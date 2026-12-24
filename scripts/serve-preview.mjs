import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const resources = new Map([
  ['/', ['preview.html', 'text/html; charset=utf-8']],
  ['/preview.html', ['preview.html', 'text/html; charset=utf-8']],
  ['/src/style.css', ['src/style.css', 'text/css; charset=utf-8']],
  ['/src/preview.mjs', ['src/preview.mjs', 'text/javascript; charset=utf-8']],
  ['/src/support-tools.mjs', ['src/support-tools.mjs', 'text/javascript; charset=utf-8']],
]);

const server = createServer(async (request, response) => {
  const resource = resources.get(request.url);
  if (request.method !== 'GET' || !resource) {
    response.writeHead(request.url === '/favicon.ico' ? 204 : 404).end();
    return;
  }
  try {
    const [file, type] = resource;
    const body = await readFile(new URL(`../${file}`, import.meta.url));
    response.writeHead(200, {
      'content-type': type,
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      'x-content-type-options': 'nosniff',
    }).end(body);
  } catch {
    response.writeHead(500).end('Preview unavailable.');
  }
});

const port = Number(process.env.PREVIEW_PORT || 4173);
server.listen(port, '127.0.0.1', () => console.log(`Offline preview: http://127.0.0.1:${server.address().port}/`));
