// A small file server for local play and tests: node tests/serve.js [port]
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', 'web');
const type = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.gz': 'application/gzip', '.webmanifest': 'application/manifest+json' };
module.exports = port => new Promise(ok => { const s = http.createServer((q, r) => {
  const f = path.join(root, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); });
}).listen(port, () => ok(s)); });
if (require.main === module) module.exports(+process.argv[2] || 8130).then(() => console.log('http://localhost:' + (process.argv[2] || 8130)));
