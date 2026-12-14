#!/usr/bin/env node
// Reproducible procedural CAD film renderer for AutoGenCAD.
// Uses headless Chrome (WebGL2 + 2D Canvas) over CDP + ffmpeg (zero npm dependencies).
//
// Usage:
//   node scripts/films/render-films.mjs            # Full render: MP4s + WebP posters + 1fps contact sheets
//   node scripts/films/render-films.mjs --preview  # Fast keyframe preview sheets in /tmp/autogencad-preview

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const MEDIA_DIR = join(ROOT, 'public/assets/media');
const REVIEW_DIR = '/tmp/autogencad-review';
const PREVIEW_DIR = '/tmp/autogencad-preview';
const FPS = 30;
const WIDTH = 1280;
const HEIGHT = 720;

const FILMS = [
  {
    name: 'cadai-workflow',
    sceneUrlPath: '/scripts/films/cadai-scene.html',
    duration: 18.0,
    posterTime: 17.3,
    previewTimes: [0.6, 2.5, 3.8, 5.55, 6.0, 6.45, 9.6, 12.8, 15.5, 17.4],
    detailSheetName: 'cadai-workflow-detail-check.png',
    detailGrid: { cols: 5, rows: 2 },
    detailTimes: [0.6, 3.8, 5.55, 6.0, 6.45, 9.5, 12.8, 14.75, 15.65, 17.4]
  },
  {
    name: 'cadkit-workflow',
    sceneUrlPath: '/scripts/films/cadkit-scene.html',
    duration: 19.0,
    posterTime: 17.6,
    previewTimes: [2.4, 3.3, 3.9, 4.4, 5.45, 5.85, 6.17, 12.8, 15.65, 17.6],
    detailSheetName: 'cadkit-workflow-clearance-check.png',
    detailGrid: { cols: 4, rows: 4 },
    detailTimes: [2.4, 2.95, 3.3, 3.65, 3.9, 4.35, 5.45, 5.8, 6.0, 6.17, 6.45, 7.45, 9.25, 12.8, 15.65, 17.6]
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
  // Wait for renderFrame + local fonts to be ready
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
    console.log(`[preview] Loading ${film.name}...`);
    await loadScene(send, url);
    const framePaths = [];
    for (let i = 0; i < film.previewTimes.length; i++) {
      const t = film.previewTimes[i];
      const buf = await captureAtTime(send, t);
      const fp = join(PREVIEW_DIR, `${film.name}-k${String(i).padStart(2, '0')}.png`);
      await writeFile(fp, buf);
      framePaths.push(fp);
    }
    // Stitch a 5x2 contact sheet for fast visual QA
    const sheetPath = join(PREVIEW_DIR, `${film.name}-preview-sheet.png`);
    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-framerate', '1',
      '-i', join(PREVIEW_DIR, `${film.name}-k%02d.png`),
      '-vf', 'scale=480:270,tile=5x2:padding=4:margin=4:color=0x1a2022',
      sheetPath
    ]);
    console.log(`[preview] Wrote ${sheetPath}`);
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

    console.log(`[render] ${film.name}: ${totalFrames} frames (${film.duration}s @ ${FPS}fps)...`);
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
      ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg error (${code}): ${ffErr}`))));
    });

    const tStart = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = f / FPS;
      const png = await captureAtTime(send, t);
      if (!ff.stdin.write(png)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if ((f + 1) % 90 === 0 || f === totalFrames - 1) {
        const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
        console.log(`  ${film.name}: ${f + 1}/${totalFrames} frames (${elapsed}s)`);
      }
    }
    ff.stdin.end();
    await ffDone;
    console.log(`[render] Wrote ${mp4Path}`);

    // Capture crisp 1280x720 WebP poster at chosen hero timestamp
    const posterPng = await captureAtTime(send, film.posterTime);
    const tmpPosterPng = join(REVIEW_DIR, `${film.name}-poster.png`);
    await writeFile(tmpPosterPng, posterPng);
    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-i', tmpPosterPng,
      '-c:v', 'libwebp',
      '-quality', '86',
      '-compression_level', '6',
      webpPath
    ]);
    console.log(`[render] Wrote ${webpPath}`);

    // Generate ~1 fps contact sheet with timestamp labels for Claude review
    const cols = 5;
    const rows = Math.ceil((Math.floor(film.duration) + 1) / cols);
    await runCmd('ffmpeg', [
      '-y', '-v', 'error',
      '-i', mp4Path,
      '-vf', `fps=1,scale=384:216,drawtext=text='%{pts\\:hms}':x=8:y=8:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=4,tile=${cols}x${rows}:padding=4:margin=6:color=0x161c1e`,
      contactPath
    ]);
    console.log(`[render] Wrote 1fps contact sheet ${contactPath}`);

    // Generate sub-second clearance & detail verification sheet (sampling between seconds)
    if (film.detailTimes && film.detailSheetName) {
      const detailDir = join(REVIEW_DIR, `${film.name}-detail-frames`);
      await mkdir(detailDir, { recursive: true });
      const labeledPaths = [];
      for (let i = 0; i < film.detailTimes.length; i++) {
        const dt = film.detailTimes[i];
        const rawPath = join(detailDir, `raw-${String(i).padStart(2, '0')}.png`);
        const lblPath = join(detailDir, `f${String(i).padStart(2, '0')}.png`);
        const buf = await captureAtTime(send, dt);
        await writeFile(rawPath, buf);
        await runCmd('ffmpeg', [
          '-y', '-v', 'error',
          '-i', rawPath,
          '-vf', `scale=480:270,drawtext=text='t=${dt.toFixed(2)}s':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.78:boxborderw=4`,
          lblPath
        ]);
        labeledPaths.push(lblPath);
      }
      const detailSheetPath = join(REVIEW_DIR, film.detailSheetName);
      await runCmd('ffmpeg', [
        '-y', '-v', 'error',
        '-framerate', '1',
        '-i', join(detailDir, 'f%02d.png'),
        '-vf', `tile=${film.detailGrid.cols}x${film.detailGrid.rows}:padding=4:margin=6:color=0x161c1e`,
        detailSheetPath
      ]);
      console.log(`[render] Wrote sub-second verification sheet ${detailSheetPath}`);
    }
  }
}

const isPreview = process.argv.includes('--preview');
const { server, port } = await startStaticServer();
const chrome = await launchChrome();
try {
  if (isPreview) {
    await renderPreview(chrome.send, port);
  } else {
    await renderFull(chrome.send, port);
  }
} finally {
  chrome.close();
  server.close();
}
