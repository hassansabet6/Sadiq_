/* Opens Sadiq on this computer with the demo tools. Run:  node tools/demo/start.mjs
   The live database is switched off on localhost, so nothing here reaches the real email list, scans or visitor numbers. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), port = +process.env.PORT || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };
http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = path.join(root, name === '/' ? 'index.html' : name);
  if (!file.startsWith(root + path.sep) || path.relative(root, file).split(path.sep).some(x => x.startsWith('.')) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
  let body = fs.readFileSync(file); if (name === '/') body = String(body).replace('</body>', '<script src="/tools/demo/messages.js"></script>\n<script src="/tools/demo/panel.js"></script>\n</body>');
  res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream'); res.setHeader('cache-control', 'no-store'); res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`Sadiq demo is running. Open http://localhost:${port} in your browser. Press Ctrl + C here to stop it.`));
