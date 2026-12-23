import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jsonl': 'application/x-ndjson; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
};

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header || '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const n = +m[2];
    if (n === 0) return 'unsatisfiable';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = +m[1];
    end = m[2] === '' ? size - 1 : Math.min(+m[2], size - 1);
    if (m[2] !== '' && +m[2] < start) return null;
  }
  if (start >= size || size === 0) return 'unsatisfiable';
  return [start, end];
}

const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--port') || 'dist';
const pi = args.indexOf('--port');
const port = pi > -1 ? Number(args[pi + 1]) : 4400;
const root = path.resolve(dir);

if (!fs.existsSync(root)) {
  console.error(`Directory not found: ${root}. Run npm run build first.`);
  process.exit(1);
}

const resolveFile = (reqUrl) => {
  let clean;
  try {
    clean = path.normalize(decodeURIComponent(String(reqUrl || '/').split('?')[0])).replace(/^([/\\])+/, '');
  } catch {
    return null;
  }
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  for (const candidate of [base, path.join(base, 'index.html'), `${base}.html`]) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // continue
    }
  }
  return null;
};

const server = http.createServer((req, res) => {
  const file = resolveFile(req.url);
  const target = file || path.join(root, '404.html');
  if (!fs.existsSync(target)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = path.extname(target).toLowerCase();
  const size = fs.statSync(target).size;
  const headers = {
    'content-type': types[ext] || 'application/octet-stream',
    'cache-control': 'no-cache',
  };
  if (ext === '.pdf') {
    headers['content-disposition'] = 'inline';
  }

  if (!file) {
    res.writeHead(404, { ...headers, 'content-length': size });
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(target).pipe(res);
    return;
  }

  headers['accept-ranges'] = 'bytes';
  const range = parseRange(req.headers.range, size);
  if (range === 'unsatisfiable') {
    res.writeHead(416, { ...headers, 'content-range': `bytes */${size}` });
    res.end();
    return;
  }
  if (range) {
    const [start, end] = range;
    res.writeHead(206, {
      ...headers,
      'content-range': `bytes ${start}-${end}/${size}`,
      'content-length': end - start + 1,
    });
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(target, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...headers, 'content-length': size });
  if (req.method === 'HEAD') res.end();
  else fs.createReadStream(target).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`serving ${root} at http://127.0.0.1:${port}/ (application/pdf inline enabled)`);
});
