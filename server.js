// Tiny static server for local preview: `node server.js`
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = 3003, DIR = __dirname;
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.json':'application/json', '.pdf':'application/pdf' };
function start(port) {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    const file = path.join(DIR, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
    if (!file.startsWith(DIR)) { res.writeHead(403); return res.end('Forbidden'); }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('404 Not Found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  srv.on('error', e => e.code === 'EADDRINUSE' ? start(port + 1) : console.error(e));
  srv.listen(port, () => console.log('READY: http://localhost:' + port + '/'));
}
start(PORT);
