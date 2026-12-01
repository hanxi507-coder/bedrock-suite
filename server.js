/* Bedrock Suite 静态服务器  →  http://127.0.0.1:8770/
   用法：node server.js [port] */
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const ROOT = path.resolve(__dirname);
const PREFIX = ROOT + path.sep;
const PORT = Number(process.argv[2] || process.env.PORT || 8770);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

const deny = (res, code, msg) => res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' }).end(msg);

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(url.parse(req.url).pathname);
  } catch (e) {
    return deny(res, 400, 'bad request');
  }
  if (pathname === '/') pathname = '/index.html';
  if (pathname.includes('\0')) return deny(res, 400, 'bad request');

  // 先拼绝对路径再校验前缀（必须带分隔符，避免 bedrock-suite2 之类的同前缀目录被放行）
  const file = path.resolve(path.join(ROOT, pathname));
  if (file !== ROOT && !file.startsWith(PREFIX)) return deny(res, 403, 'forbidden');

  fs.readFile(file, (err, data) => {
    if (err) return deny(res, 404, '404 ' + pathname);
    res.writeHead(200, {
      'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Bedrock Suite → http://127.0.0.1:${PORT}/`);
});
