import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';

let server;
let base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (!server) return;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
async function get(path) {
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(5000) });
  assert.match(response.headers.get('content-type') ?? '', /application\/json/);
  return { response, body: await response.json() };
}

test('GET / returns JSON endpoint information', async () => {
  const { response, body } = await get('/');
  assert.equal(response.status, 200); assert.equal(body.success, true);
  assert.equal(body.endpoints.health, '/health');
});
test('GET /health returns a running server message', async () => {
  const { response, body } = await get('/health');
  assert.equal(response.status, 200); assert.equal(body.status, 'ok'); assert.equal(body.success, true);
});
test('GET /api/center returns all required center fields', async () => {
  const { response, body } = await get('/api/center');
  assert.equal(response.status, 200);
  for (const field of ['name', 'address', 'phone', 'email']) assert.equal(typeof body.data[field], 'string');
});
test('GET /api/courses returns all eight courses with correct types', async () => {
  const { response, body } = await get('/api/courses');
  assert.equal(response.status, 200); assert.equal(body.total, 8); assert.equal(body.total, body.data.length);
  for (const item of body.data) {
    assert.deepEqual(Object.keys(item).sort(), ['id', 'courseName', 'duration', 'tuition', 'description', 'status'].sort());
    assert.equal(typeof item.id, 'number'); assert.equal(typeof item.duration, 'number');
    assert.equal(typeof item.tuition, 'number'); assert.equal(typeof item.status, 'boolean');
    assert.equal(typeof item.courseName, 'string'); assert.equal(typeof item.description, 'string');
  }
});
for (const [status, ids] of [['true', [1,2,4,6,7]], ['false', [3,5,8]], ['TRUE', [1,2,4,6,7]]]) {
  test(`GET /api/courses?status=${status}`, async () => {
    const { response, body } = await get(`/api/courses?status=${status}`);
    assert.equal(response.status, 200); assert.deepEqual(body.data.map((item) => item.id), ids);
  });
}
for (const id of [1, 3]) {
  test(`GET /api/courses/${id} returns its detail`, async () => {
    const { response, body } = await get(`/api/courses/${id}`);
    assert.equal(response.status, 200); assert.equal(body.data.id, id);
  });
}
for (const name of ['React', 'react', 'rEaCt', '  React  ']) {
  test(`search handles ${JSON.stringify(name)} before the /:id route`, async () => {
    const { response, body } = await get(`/api/courses/search?name=${encodeURIComponent(name)}`);
    assert.equal(response.status, 200); assert.deepEqual(body.data.map((item) => item.id), [1,5]);
  });
}
test('search combines with status=true', async () => {
  const { response, body } = await get('/api/courses/search?name=React&status=true');
  assert.equal(response.status, 200); assert.deepEqual(body.data.map((item) => item.id), [1]);
});
test('search handles accented Vietnamese', async () => {
  const { response, body } = await get(`/api/courses/search?name=${encodeURIComponent('VĂN PHÒNG')}`);
  assert.equal(response.status, 200); assert.deepEqual(body.data.map((item) => item.id), [6]);
});
test('unmatched search returns 200 and an empty list', async () => {
  const { response, body } = await get('/api/courses/search?name=ZZZZ-NO-COURSE');
  assert.equal(response.status, 200); assert.deepEqual(body, { success: true, total: 0, data: [] });
});
for (const [path, status] of [
  ['/api/courses/999999', 404], ['/api/courses/abc', 400], ['/api/courses/1abc', 400],
  ['/api/courses/0', 400], ['/api/courses/-1', 400], ['/api/courses/1.5', 400],
  ['/api/courses/01', 400], ['/api/courses/9007199254740992', 400],
  ['/api/courses?status=yes', 400], ['/api/courses?status=', 400],
  ['/api/courses?status=true&status=false', 400],
  ['/api/courses/search', 400], ['/api/courses/search?name=', 400],
  ['/api/courses/search?name=%20%20', 400], ['/api/courses/search?name=React&name=Python', 400],
  ['/api/courses/search?name=React&status=yes', 400], ['/api/missing', 404],
  ['/api/courses/%E0%A4%A', 400]
]) {
  test(`GET ${path} returns JSON ${status}`, async () => {
    const { response, body } = await get(path);
    assert.equal(response.status, status); assert.equal(body.success, false);
    assert.equal(typeof body.message, 'string'); assert.ok(body.message.length > 0);
    assert.equal(body.stack, undefined);
  });
}
test('API responses allow public cross-origin access', async () => {
  const { response } = await get('/api/courses');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('x-powered-by'), null);
});
test('OPTIONS preflight returns 204', async () => {
  const response = await fetch(`${base}/api/courses`, { method: 'OPTIONS', signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});
test('an unimplemented POST does not change data and returns JSON 404', async () => {
  const response = await fetch(`${base}/api/courses`, { method: 'POST', signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 404); assert.equal((await response.json()).success, false);
  const { body } = await get('/api/courses'); assert.equal(body.total, 8);
});
