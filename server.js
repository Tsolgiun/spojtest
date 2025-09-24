// Minimal Node server for compiling and running C code locally
// WARNING: Do NOT expose this to untrusted users or networks.

const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { exec, spawn } = require('child_process');

const PORT = process.env.PORT ? Number(process.env.PORT) : 8090;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const TMP_DIR = path.join(ROOT, 'tmp');

if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.ico': return 'image/x-icon';
    default: return 'text/plain; charset=utf-8';
  }
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (d) => chunks.push(d));
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        const obj = text ? JSON.parse(text) : {};
        resolve(obj);
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  const parsed = url.parse(req.url);
  let pathname = parsed.pathname || '/';
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    res.writeHead(200, { 'Content-Type': contentTypeFor(filePath) });
    fs.createReadStream(filePath).pipe(res);
  });
}

function makeRunDir() {
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const dir = path.join(TMP_DIR, name);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function cleanupDir(dir) {
  fs.rm(dir, { recursive: true, force: true }, () => {});
}

function compileC(dir) {
  return new Promise((resolve) => {
    const cmd = 'gcc main.c -O2 -std=c11 -o main';
    exec(cmd, { cwd: dir, timeout: 15000, maxBuffer: 2 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) {
        resolve({ ok: false, code: typeof error.code === 'number' ? error.code : -1, output: (stdout || '') + (stderr || '') });
      } else {
        resolve({ ok: true, code: 0, output: (stdout || '') + (stderr || '') });
      }
    });
  });
}

function runBinary(dir, input, timeoutMs) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn('./main', [], { cwd: dir });
    let stdout = '';
    let stderr = '';
    let killed = false;

    const timer = setTimeout(() => {
      killed = true;
      child.kill('SIGKILL');
    }, Math.max(1, Math.min(timeoutMs || 2000, 20000)));

    child.stdout.on('data', (d) => { stdout += d.toString('utf-8'); });
    child.stderr.on('data', (d) => { stderr += d.toString('utf-8'); });

    if (input && input.length) {
      child.stdin.write(input);
    }
    child.stdin.end();

    child.on('close', (code) => {
      clearTimeout(timer);
      const timeMs = Date.now() - start;
      resolve({ code: killed ? null : code, stdout, stderr, timeMs, killed });
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: null, stdout, stderr: String(err), timeMs: Date.now() - start, killed });
    });
  });
}

async function handleRun(req, res) {
  let body;
  try {
    body = await readJson(req);
  } catch (e) {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
  }

  const code = typeof body.code === 'string' ? body.code : '';
  const input = typeof body.input === 'string' ? body.input : '';
  const timeoutMs = typeof body.timeoutMs === 'number' ? body.timeoutMs : 2000;

  if (!code.trim()) {
    return sendJson(res, 400, { ok: false, error: 'Missing C code' });
  }

  const dir = makeRunDir();
  const sourcePath = path.join(dir, 'main.c');
  try {
    fs.writeFileSync(sourcePath, code, 'utf-8');
  } catch (e) {
    cleanupDir(dir);
    return sendJson(res, 500, { ok: false, error: 'Failed to write source file' });
  }

  const compile = await compileC(dir);
  if (!compile.ok) {
    const resp = { ok: false, compile: { code: compile.code, output: compile.output } };
    sendJson(res, 200, resp);
    cleanupDir(dir);
    return;
  }

  const run = await runBinary(dir, input, timeoutMs);
  const resp = { ok: true, compile: { code: 0, output: '' }, run: { code: run.code, stdout: run.stdout, stderr: run.stderr, timeMs: run.timeMs } };
  sendJson(res, 200, resp);
  cleanupDir(dir);
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);
  if (req.method === 'POST' && parsed.pathname === '/api/run') {
    return handleRun(req, res);
  }
  if (req.method === 'GET') {
    return serveStatic(req, res);
  }
  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`spojtest server listening on http://localhost:${PORT}`);
});
