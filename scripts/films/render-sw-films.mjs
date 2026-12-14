#!/usr/bin/env node
// Reproducible procedural SOLIDWORKS-styled CAD film renderer for AutoGenCAD.
// Uses headless Chrome (WebGL2 + 2D Canvas) over CDP + ffmpeg (zero npm dependencies).
//
// Usage:
//   node scripts/films/render-sw-films.mjs            # Full render: MP4s + WebP posters + 1fps contact sheets
//   node scripts/films/render-sw-films.mjs --preview  # Fast keyframe preview sheets in /tmp/autogencad-sw-preview

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const MEDIA_DIR = join(ROOT, 'public/assets/media');
const REVIEW_DIR = '/tmp/autogencad-review';
const PREVIEW_DIR = '/tmp/autogencad-sw-preview';
const FPS = 30;
const WIDTH = 1280;
const HEIGHT = 720;

const FILMS = [
  {
    name: 'cadai-solidworks',
    sceneUrlPath: '/scripts/films/cadai-sw-scene.html',
    duration: 19.0,
    posterTime: 18.0,
    previewTimes: [1.1, 2.7, 4.7, 5.7, 7.2, 8.5, 11.4, 13.4, 15.3, 18.0]
  },
  {
    name: 'cadkit-solidworks',
    sceneUrlPath: '/scripts/films/cadkit-sw-scene.html',
    duration: 19.5,
    posterTime: 18.2,
    previewTimes: [1.2, 3.0, 4.3, 5.9, 6.9, 8.7, 10.1, 11.5, 13.2, 18.2]
  }
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function startStaticServer() {
  return new Promise((resolveServer) => {
    const server = createServer(async (req, res) => {
      try {
        const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
        const full = resolve(ROOT, '.' + cleanPath);
        if (!full.startsWith(ROOT)) {
          res.writeHead(403).end('Forbidden');
          return;
        }
        const data = await readFile(full);
        res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' });
        res.end(data);
      } catch {
        res.writeHead(404).end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      resolveServer({ server, port: server.address().port });
    });
  });
}

async function launchChrome() {
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
    '--hide-scrollbars',
    `--window-size=${WIDTH},${HEIGHT}`,
    '--remote-debugging-port=0',
    'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((res, rej) => {
    let stderr = '';
    const timer = setTimeout(() => rej(new Error('Chrome launch timeout: ' + stderr)), 15000);
    chrome.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        res(m[1]);
      }
    });
    chrome.on('exit', (code) => {
      clearTimeout(timer);
      rej(new Error(`Chrome exited early (${code}): ${stderr}`));
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve: res, reject: rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    }
  });

  const cdp = (method, params = {}, sessionId = undefined) =>
    new Promise((res, rej) => {
      const id = nextId++;
      pending.set(id, { resolve: res, reject: rej });
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      ws.send(JSON.stringify(payload));
    });

  const { targetInfos } = await cdp('Target.getTargets');
  const pageTarget = targetInfos.find((t) => t.type === 'page');
  const { sessionId } = await cdp('Target.attachToTarget', { targetId: pageTarget.targetId, flatten: true });
  const send = (method, params = {}) => cdp(method, params, sessionId);

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false
  });

  return {
    send,
    close: () => {
      try { ws.close(); } catch {}
      try { chrome.kill('SIGKILL'); } catch {}
    }
  };
}

function runCmd(bin, args) {
  return new Promise((res, rej) => {
    const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => (code === 0 ? res() : rej(new Error(`${bin} failed (${code}): ${err}`))));
  });
}

async function loadScene(send, url) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    const check = await send('Runtime.evaluate', {
      expression: 'typeof window.renderFrame === "function" && document.fonts.status === "loaded"',
      returnByValue: true
    });
    if (check.result?.value === true) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await send('Runtime.evaluate', {
    expression: 'document.fonts.ready.then(() => true)',
    awaitPromise: true
  });
}

async function captureAtTime(send, t) {
  await send('Runtime.evaluate', {
    expression: `window.renderFrame(${t.toFixed(6)}); true`,
    returnByValue: true
  });
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true
  });
  return Buffer.from(data, 'base64');
}

async function renderPreview(send, port) {
  await mkdir(PREVIEW_DIR, { recursive: true });
  for (const film of FILMS) {
    const url = `http://127.0.0.1:${port}${film.sceneUrlPath}`;
    console.log(`[sw-preview] Loading ${film.name}...`);
    await loadScene(send, url);
    for (let i = 0; i < film.previewTimes.length; i++) {
      const t = film.previewTimes[i];
      const buf = await captureAtTime(send, t);
      await writeFile(join(PREVIEW_DIR, `${film.name}-k${String(i).padStart(2, '0')}.png`), buf);
    }
    const sheetPath = join(PREVIEW_DIR, `${film.name}-preview-sheet.png`);
    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-framerate', '1',
      '-i', join(PREVIEW_DIR, `${film.name}-k%02d.png`),
      '-vf', 'scale=480:270,tile=5x2:padding=4:margin=4:color=0x1a2022',
      sheetPath
    ]);
    console.log(`[sw-preview] Wrote ${sheetPath}`);
  }
}

async function renderFull(send, port) {
  await mkdir(MEDIA_DIR, { recursive: true });
  await mkdir(REVIEW_DIR, { recursive: true });

  for (const film of FILMS) {
    const url = `http://127.0.0.1:${port}${film.sceneUrlPath}`;
    const mp4Path = join(MEDIA_DIR, `${film.name}.mp4`);
    const webpPath = join(MEDIA_DIR, `${film.name}.webp`);
    const contactPath = join(REVIEW_DIR, `${film.name}-contact-1fps.png`);
    const totalFrames = Math.round(film.duration * FPS);

    console.log(`[sw-render] ${film.name}: ${totalFrames} frames (${film.duration}s @ ${FPS}fps)...`);
    await loadScene(send, url);

    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-framerate', String(FPS),
      '-i', '-',
      '-c:v', 'libx264',
      '-profile:v', 'high',
      '-level', '4.1',
      '-preset', 'slow',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-an',
      mp4Path
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });
    const ffDone = new Promise((res, rej) => {
      ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg failed (${code}): ${ffErr}`))));
    });

    for (let f = 0; f < totalFrames; f++) {
      const t = f / FPS;
      const buf = await captureAtTime(send, t);
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if ((f + 1) % 120 === 0 || f + 1 === totalFrames) {
        console.log(`  [${film.name}] frame ${f + 1}/${totalFrames} (${t.toFixed(1)}s)`);
      }
    }
    ff.stdin.end();
    await ffDone;
    console.log(`[sw-render] Encoded ${mp4Path}`);

    const posterBuf = await captureAtTime(send, film.posterTime);
    const posterPng = join(REVIEW_DIR, `${film.name}-poster.png`);
    await writeFile(posterPng, posterBuf);
    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-i', posterPng,
      '-c:v', 'libwebp',
      '-quality', '88',
      webpPath
    ]);
    console.log(`[sw-render] Poster ${webpPath}`);

    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-i', mp4Path,
      '-vf', 'fps=1,scale=320:180,tile=5x4:padding=4:margin=4:color=0x161b1c',
      '-frames:v', '1',
      contactPath
    ]);
    console.log(`[sw-render] Contact sheet ${contactPath}`);
  }
}

const isPreview = process.argv.includes('--preview');
const { server, port } = await startStaticServer();
let browser;
try {
  browser = await launchChrome();
  if (isPreview) await renderPreview(browser.send, port);
  else await renderFull(browser.send, port);
} finally {
  if (browser) browser.close();
  server.close();
}
