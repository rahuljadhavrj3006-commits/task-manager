// A tiny API gateway for learning. It issues JWTs, verifies them, enforces CSRF and roles,
// then forwards allowed requests to json-server. Node built-ins only: no npm packages.
import { createServer } from 'node:http';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const PORT = 3001;
const DATA_API = 'http://localhost:3000';
const SECRET = 'dev-only-secret-never-use-in-production';
const TOKEN_TTL_SECONDS = Number(process.argv[2] ?? 900); // 15 min; `node server/api-gateway.mjs 30` = 30 s

const USERS = [
  { username: 'rahul', password: 'angular22', role: 'admin' },
  { username: 'guest', password: 'guest123', role: 'user' },
];

const base64url = text => Buffer.from(text).toString('base64url');
const hmac = data => createHmac('sha256', SECRET).update(data).digest('base64url');

function signToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64url(JSON.stringify({
    sub: user.username, role: user.role, iat: now, exp: now + TOKEN_TTL_SECONDS,
  }));
  return `${header}.${payload}.${hmac(`${header}.${payload}`)}`;
}

function verifyToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return { error: 'Malformed token' };
  const [header, payload, signature] = parts;
  const expected = Buffer.from(hmac(`${header}.${payload}`));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return { error: 'Invalid signature' };
  }
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (claims.exp * 1000 <= Date.now()) return { error: 'Token expired' };
  return { claims };
}

function readCookie(req, name) {
  for (const part of req.headers.cookie?.split(';') ?? []) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const started = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - started} ms)`));

  try {
    // 1. Login: check the password, return a signed token, set the CSRF cookie.
    if (req.method === 'POST' && req.url === '/auth/login') {
      const { username, password } = JSON.parse((await readBody(req)).toString() || '{}');
      const user = USERS.find(u => u.username === username && u.password === password);
      if (!user) return send(res, 401, { message: 'Wrong username or password' });
      const xsrf = randomBytes(16).toString('hex');
      return send(res, 200, { accessToken: signToken(user) }, {
        'Set-Cookie': `XSRF-TOKEN=${xsrf}; Path=/; SameSite=Strict`,
      });
    }

    // 2. Authentication: every other request needs a valid Bearer token.
    const authHeader = req.headers.authorization ?? '';
    if (!authHeader.startsWith('Bearer ')) return send(res, 401, { message: 'Missing token' });
    const { claims, error } = verifyToken(authHeader.slice(7));
    if (error) return send(res, 401, { message: error });

    // 3. CSRF: requests that change data must echo the cookie value in a header.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const cookie = readCookie(req, 'XSRF-TOKEN');
      if (!cookie || req.headers['x-xsrf-token'] !== cookie) {
        return send(res, 403, { message: 'CSRF check failed' });
      }
    }

    // 4. Authorization: only admins may delete.
    if (req.method === 'DELETE' && claims.role !== 'admin') {
      return send(res, 403, { message: 'Only admins can delete tasks' });
    }

    // 5. Forward the allowed request to json-server.
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await readBody(req);
    const upstream = await fetch(DATA_API + req.url, {
      method: req.method,
      headers: { 'Content-Type': req.headers['content-type'] ?? 'application/json' },
      body,
    });
    res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' });
    res.end(await upstream.text());
  } catch (err) {
    console.error(err);
    send(res, 502, { message: 'Gateway error' });
  }
});

server.listen(PORT, () => console.log(`API gateway on http://localhost:${PORT} (tokens live ${TOKEN_TTL_SECONDS}s)`));