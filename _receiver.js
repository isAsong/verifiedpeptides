const http = require('http');
const fs = require('fs');
const path = require('path');

const DEST = '/www/wwwroot/web/verifiedpeptides/public/images/coas-png';
const MANIFEST = '/www/wwwroot/web/verifiedpeptides/_coas_manifest.json';
const PORT = 3001;

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  };
}

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors());
    return res.end();
  }
  if (req.method !== 'POST') {
    res.writeHead(405, cors());
    return res.end('method not allowed');
  }
  const q = req.url.split('?')[1] || '';
  const params = {};
  q.split('&').forEach(kv => {
    const i = kv.indexOf('=');
    if (i > 0) params[kv.slice(0, i)] = kv.slice(i + 1);
  });

  if (params.action === 'dump') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      const incoming = JSON.parse(body);
      let existing = [];
      try { existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch (e) {}
      if (!Array.isArray(existing)) existing = [];
      const key = r => (r.name || '') + '|' + (r.batch || '');
      const seen = new Set(existing.map(key));
      for (const r of incoming) { if (!seen.has(key(r))) { existing.push(r); seen.add(key(r)); } }
      fs.writeFileSync(MANIFEST, JSON.stringify(existing));
      res.writeHead(200, { 'Content-Type': 'application/json', ...cors() });
      res.end(JSON.stringify({ ok: true, bytes: body.length }));
    });
    return;
  }

  const rawName = params.name || '';
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    if (!buf.length) {
      res.writeHead(400, { 'Content-Type': 'application/json', ...cors() });
      return res.end(JSON.stringify({ ok: false, error: 'empty body' }));
    }
    let safe = '';
    try { safe = decodeURIComponent(rawName); } catch (e) { safe = rawName; }
    safe = path.basename(safe).replace(/[^\w.\-]/g, '_');
    if (!safe) safe = 'img-' + Date.now() + '.bin';
    fs.mkdirSync(DEST, { recursive: true });
    fs.writeFileSync(path.join(DEST, safe), buf);
    res.writeHead(200, { 'Content-Type': 'application/json', ...cors() });
    res.end(JSON.stringify({ ok: true, saved: safe, bytes: buf.length }));
  });
}).listen(PORT, '127.0.0.1', () => console.log('coas upload receiver on ' + PORT));
