const http = require('http');
const fs = require('fs');
const path = require('path');
const orders = JSON.parse(fs.readFileSync(path.join(__dirname, 'orders.json'), 'utf8'));

function stats(range) {
  const days = { '7d': 7, '30d': 30, '90d': 90 }[range] || 7;
  const end = new Date('2026-06-30T00:00:00Z').getTime();
  const rows = orders.filter((o) => new Date(o.date).getTime() > end - days * 864e5);
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const by = (key) => {
    const groups = {};
    for (const o of rows) (groups[o[key]] ||= []).push(o.total);
    return Object.entries(groups).map(([name, xs]) => ({ name, orders: xs.length, average: sum(xs) / xs.length }));
  };
  return { orders: rows.length, revenue: sum(rows.map((o) => o.total)), averageOrder: rows.length ? sum(rows.map((o) => o.total)) / rows.length : 0, categories: by('category'), stores: by('store') };
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/stats') {
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify(stats(url.searchParams.get('range'))));
    }
    const file = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : path.basename(url.pathname));
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('content-type', file.endsWith('.html') ? 'text/html' : 'text/plain');
    res.end(fs.readFileSync(file));
  })
  .listen(process.env.PORT || 4000);
