// Run with: npm run test:server
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const dir = mkdtempSync(join(tmpdir(), 'curio-'));
const file = join(dir, 'accounts.json');
const exp = Date.now() + 1e7;
const seed = {
  users: Object.fromEntries(
    [['t', 'teacher'], ['a', 'student'], ['b', 'student']].map(([id, role]) => [id, { id, name: id, role, classId: 'c' }]),
  ),
  classes: { c: { id: 'c', teacherId: 't', code: 'ABCDEF' } },
  progress: {},
  sessions: { tt: { userId: 't', exp }, ta: { userId: 'a', exp }, tb: { userId: 'b', exp }, old: { userId: 'a', exp: 1 } },
};
let server;
const call = (method, path, token, body) =>
  fetch(BASE + path, { method, headers: { authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
const stored = () => JSON.parse(readFileSync(file, 'utf8'));

before(async () => {
  writeFileSync(file, JSON.stringify(seed));
  server = spawn(process.execPath, [join(import.meta.dirname, 'index.mjs')], {
    env: { ...process.env, PORT, DATA_DIR: dir, RATE_LIMIT: '5', ELEVENLABS_API_KEY: '', IFM_API_KEY: '' },
  });
  for (let i = 0; i < 50; i += 1) {
    if (await fetch(`${BASE}/healthz`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('server did not start');
});
after(() => {
  server.kill();
  rmSync(dir, { recursive: true, force: true });
});

test('a slow save does not undo one that finished while it was arriving', async () => {
  const body = JSON.stringify({ progress: { completed: ['math/fractions'], coins: 5 } });
  const slow = connect(PORT, '127.0.0.1');
  slow.write(`PUT /api/progress HTTP/1.1\r\nHost: x\r\nConnection: close\r\nAuthorization: Bearer ta\r\nContent-Length: ${body.length}\r\n\r\n${body.slice(0, 10)}`);
  await new Promise((r) => setTimeout(r, 150));
  assert.equal((await call('PUT', '/api/progress', 'tb', { progress: { completed: ['physics/motion'] } })).status, 200);
  slow.write(body.slice(10));
  await new Promise((r) => slow.on('close', r).resume());
  assert.deepEqual(stored().progress.a.completed, ['math/fractions']);
  assert.deepEqual(stored().progress.b.completed, ['physics/motion']);
  assert.ok(!('old' in stored().sessions));
});

test('only the teacher can reset a student', async () => {
  assert.equal((await call('POST', '/api/class/reset', 'ta', { studentId: 'b' })).status, 403);
  assert.equal((await call('POST', '/api/class/reset', 'tt', { studentId: '__proto__' })).status, 404);
  assert.equal((await call('POST', '/api/class/reset', 'tt', { studentId: 'b' })).status, 200);
  assert.deepEqual(stored().progress.b.completed, []);
});

test('paid endpoints are limited per visitor', async () => {
  const statuses = [];
  for (let i = 0; i < 6; i += 1) statuses.push((await call('POST', '/api/speak', '', { text: 'hi' })).status);
  assert.deepEqual(statuses, [503, 503, 503, 503, 503, 429]);
});

test('an unreadable account file is an error, never silently replaced', async () => {
  writeFileSync(file, '{broken');
  assert.equal((await call('GET', '/api/auth/me', 'ta')).status, 400);
  assert.equal((await call('POST', '/api/auth/logout', 'ta')).status, 400);
  assert.equal(readFileSync(file, 'utf8'), '{broken');
});
