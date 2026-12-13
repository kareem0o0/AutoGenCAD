import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../dist', import.meta.url));
const fallback = await readFile(join(directory, '404.html'));
const port = Number(process.env.PORT ?? 4173);
const host = process.env.PREVIEW_HOST ?? '127.0.0.1';
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8'
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const url = new URL(request.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    let file = resolve(directory, '.' + path);
    if (file !== directory && !file.startsWith(directory + sep)) {
      response.writeHead(403).end();
      return;
    }

    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      file = join(file, 'index.html');
    }

    const content = await readFile(file);
    const extension = extname(file);
    const headers = {
      'Content-Type': types[extension] ?? 'application/octet-stream',
      'Content-Length': content.length
    };
    if (extension === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      const range = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      if (range && (range[1] || range[2])) {
        const last = content.length - 1;
        const start = range[1] ? Number(range[1]) : Math.max(0, content.length - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(last, Number(range[2])) : last;
        if (start > end) {
          response.writeHead(416, { 'Content-Range': 'bytes */' + content.length }).end();
          return;
        }
        headers['Content-Length'] = end - start + 1;
        headers['Content-Range'] = `bytes ${start}-${end}/${content.length}`;
        response.writeHead(206, headers).end(request.method === 'HEAD' ? undefined : content.subarray(start, end + 1));
        return;
      }
    }
    response.writeHead(200, headers).end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(404, { 'Content-Type': types['.html'] })
      .end(request.method === 'HEAD' ? undefined : fallback);
  }
});

server.listen(port, host, () => console.log(`AutoGenCAD preview at http://${host}:${port}/`));
