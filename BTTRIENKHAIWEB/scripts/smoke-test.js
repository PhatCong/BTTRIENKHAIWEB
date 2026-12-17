import assert from 'node:assert/strict';

const input = process.argv[2] ?? 'http://localhost:3000';
let base;
try {
  const url = new URL(input);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || !['', '/'].includes(url.pathname)) {
    throw new Error('Use only an http(s) origin, without credentials, path, query, or fragment.');
  }
  base = url.origin;
} catch (error) {
  console.error(`Invalid base URL: ${error.message}`);
  process.exit(1);
}

const listIsValid = (body) => {
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
  assert.equal(body.total, body.data.length);
};
const checks = [
  ['/health', 200, (body) => { assert.equal(body.status, 'ok'); assert.equal(body.success, true); }],
  ['/api/center', 200, (body) => { for (const field of ['name', 'address', 'phone', 'email']) assert.equal(typeof body.data[field], 'string'); }],
  ['/api/courses', 200, (body) => { listIsValid(body); assert.ok(body.total > 0); }],
  ['/api/courses?status=true', 200, (body) => { listIsValid(body); assert.ok(body.data.every((course) => course.status === true)); }],
  ['/api/courses?status=false', 200, (body) => { listIsValid(body); assert.ok(body.data.every((course) => course.status === false)); }],
  ['/api/courses/1', 200, (body) => assert.equal(body.data.id, 1)],
  ['/api/courses/search?name=rEaCt', 200, (body) => { listIsValid(body); assert.ok(body.total > 0); assert.ok(body.data.every((course) => course.courseName.toLowerCase().includes('react'))); }],
  ['/api/courses/search?name=React&status=true', 200, (body) => { listIsValid(body); assert.ok(body.data.every((course) => course.status === true)); }],
  ['/api/courses/search?name=zzzz-not-a-course-zzzz', 200, (body) => { listIsValid(body); assert.equal(body.total, 0); }],
  ['/api/courses/999999', 404, (body) => assert.equal(body.success, false)],
  ['/api/courses/abc', 400, (body) => assert.equal(body.success, false)],
  ['/api/courses?status=invalid', 400, (body) => assert.equal(body.success, false)],
  ['/api/courses/search', 400, (body) => assert.equal(body.success, false)],
  ['/api/not-found', 404, (body) => assert.equal(body.success, false)]
];

let failed = 0;
for (const [path, expected, validate] of checks) {
  try {
    const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(120000) });
    assert.equal(response.status, expected);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
    validate(await response.json());
    console.log(`PASS ${expected} GET ${path}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL GET ${path}: ${error.message}`);
  }
}
console.log(`Result: ${checks.length - failed}/${checks.length} checks passed against ${base}`);
process.exitCode = failed ? 1 : 0;
