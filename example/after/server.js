const http = require('http');
const fs = require('fs');
const path = require('path');
const orders = JSON.parse(fs.readFileSync(path.join(__dirname, 'orders.json'), 'utf8'));

const DAY = 864e5;
const RANGES = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
const time = (o) => new Date(o.date).getTime();
const isoDate = (ms) => new Date(ms).toISOString().slice(0, 10);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);

// Ranges count back from the newest order, not from today
const newest = Math.max(...orders.map(time));
const oldest = Math.min(...orders.map(time));

function totals(rows) {
  const revenue = sum(rows.map((o) => o.total));
  return { orders: rows.length, revenue, averageOrder: rows.length ? revenue / rows.length : 0 };
}

function stats(range) {
  const days = RANGES[range];
  const start = newest - days * DAY;
  const rows = orders.filter((o) => time(o) > start);
  const earlier = orders.filter((o) => time(o) > start - days * DAY && time(o) <= start);
  const by = (key) => {
    const groups = {};
    for (const o of rows) (groups[o[key]] ||= []).push(o.total);
    return Object.entries(groups).map(([name, xs]) => ({ name, orders: xs.length, average: sum(xs) / xs.length }));
  };
  return {
    ...totals(rows),
    days,
    from: isoDate(start + DAY),
    to: isoDate(newest),
    // Only when the orders on file cover the whole earlier period
    previous: start - days * DAY + DAY >= oldest ? totals(earlier) : null,
    categories: by('category'),
    stores: by('store'),
  };
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/stats') {
      res.setHeader('content-type', 'application/json');
      const range = url.searchParams.get('range') || '7d';
      if (!Object.hasOwn(RANGES, range)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: `Unknown range. Use one of: ${Object.keys(RANGES).join(', ')}` }));
      }
      return res.end(JSON.stringify(stats(range)));
    }
    const file = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : path.basename(url.pathname));
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('content-type', file.endsWith('.html') ? 'text/html' : 'text/plain');
    res.end(fs.readFileSync(file));
  })
  .listen(process.env.PORT || 4000);
