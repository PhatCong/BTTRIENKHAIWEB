import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import courses from '../src/data/courses.js';
import center from '../src/data/center.js';
import HttpError from '../src/utils/HttpError.js';
import { parseStatus, parseCourseId, parseSearchName, parsePort } from '../src/utils/validation.js';
import { listCourses, getCourseById, searchCourses } from '../src/services/courseService.js';
import { getCourses, getCourseDetail, searchCourse } from '../src/controllers/courseController.js';
import { getCenter } from '../src/controllers/centerController.js';
import { getHealth } from '../src/controllers/healthController.js';
import notFound from '../src/middleware/notFound.js';
import errorHandler from '../src/middleware/errorHandler.js';
import publicReadOnlyCors from '../src/middleware/publicReadOnlyCors.js';

function hasStatus(code) {
  return (error) => error instanceof HttpError && error.statusCode === code;
}
function responseStub() {
  return {
    statusCode: undefined,
    body: undefined,
    headers: {},
    headersSent: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    sendStatus(code) { this.statusCode = code; return this; }
  };
}

test('sample courses contain exactly the six required fields and correct types', () => {
  assert.equal(courses.length, 8);
  assert.equal(new Set(courses.map((course) => course.id)).size, courses.length);
  for (const course of courses) {
    assert.deepEqual(Object.keys(course).sort(), ['id', 'courseName', 'duration', 'tuition', 'description', 'status'].sort());
    for (const field of ['id', 'duration', 'tuition']) {
      assert.equal(typeof course[field], 'number');
      assert.ok(Number.isFinite(course[field]) && course[field] > 0);
    }
    assert.ok(Number.isSafeInteger(course.id));
    for (const field of ['courseName', 'description']) {
      assert.equal(typeof course[field], 'string');
      assert.ok(course[field].length > 0);
    }
    assert.equal(typeof course.status, 'boolean');
  }
});
test('sample data includes open and closed courses', () => {
  assert.ok(courses.some((item) => item.status));
  assert.ok(courses.some((item) => !item.status));
});
test('sample data is immutable', () => {
  assert.ok(Object.isFrozen(courses));
  assert.ok(courses.every((item) => Object.isFrozen(item)));
  assert.throws(() => { courses[0].status = false; }, TypeError);
});
test('center includes all four contact fields as nonempty strings', () => {
  assert.deepEqual(Object.keys(center).sort(), ['name', 'address', 'phone', 'email'].sort());
  for (const value of Object.values(center)) assert.ok(typeof value === 'string' && value.length > 0);
});

for (const [input, expected] of [[undefined, undefined], ['true', true], ['false', false], ['TRUE', true], [' FaLsE ', false]]) {
  test(`parseStatus accepts ${JSON.stringify(input)}`, () => assert.equal(parseStatus(input), expected));
}
for (const input of ['', '1', 'yes', 'invalid', true, false, ['true', 'false'], {}]) {
  test(`parseStatus rejects ${JSON.stringify(input)}`, () => assert.throws(() => parseStatus(input), hasStatus(400)));
}
for (const input of ['1', '8', '999999', String(Number.MAX_SAFE_INTEGER)]) {
  test(`parseCourseId accepts ${input}`, () => assert.equal(parseCourseId(input), Number(input)));
}
for (const input of ['abc', '1abc', '0', '-1', '1.5', '1e2', '01', '+1', ' 1', '', '9007199254740992']) {
  test(`parseCourseId rejects ${JSON.stringify(input)}`, () => assert.throws(() => parseCourseId(input), hasStatus(400)));
}
test('search trims whitespace and ignores case', () => assert.equal(parseSearchName('  rEaCt  '), 'react'));
test('search normalizes decomposed Unicode', () => assert.equal(parseSearchName('VĂN'.normalize('NFD')), 'văn'));
for (const input of [undefined, '', '   ', ['React', 'Python'], 42, {}]) {
  test(`parseSearchName rejects ${JSON.stringify(input)}`, () => assert.throws(() => parseSearchName(input), hasStatus(400)));
}

test('listCourses returns all courses when status is omitted', () => assert.deepEqual(listCourses(), courses));
test('listCourses returns only open courses', () => assert.deepEqual(listCourses('true').map((c) => c.id), [1, 2, 4, 6, 7]));
test('listCourses returns only closed courses', () => assert.deepEqual(listCourses('false').map((c) => c.id), [3, 5, 8]));
test('filtered lists do not mutate the original data', () => {
  const list = listCourses('true');
  list.pop();
  assert.equal(courses.length, 8);
  assert.equal(listCourses('true').length, 5);
});
test('getCourseById returns the expected course', () => assert.equal(getCourseById('1'), courses[0]));
test('getCourseById also returns closed courses', () => assert.equal(getCourseById('3').status, false));
test('a valid but nonexistent id returns 404', () => assert.throws(() => getCourseById('999999'), hasStatus(404)));
test('an invalid id returns 400 instead of 404', () => assert.throws(() => getCourseById('abc'), hasStatus(400)));
test('React search returns both matching courses', () => assert.deepEqual(searchCourses('React').map((c) => c.id), [1, 5]));
test('mixed-case search returns identical results', () => assert.deepEqual(searchCourses('rEaCt'), searchCourses('REACT')));
test('leading and trailing search spaces are ignored', () => assert.deepEqual(searchCourses('  React '), searchCourses('React')));
test('search matches substrings rather than only full names', () => assert.deepEqual(searchCourses('xpre').map((c) => c.id), [2]));
test('search supports accented Vietnamese and Unicode normalization', () => {
  assert.deepEqual(searchCourses('VĂN PHÒNG'.normalize('NFD')).map((c) => c.id), [6]);
});
test('search does not silently remove Vietnamese diacritics', () => assert.deepEqual(searchCourses('van phong'), []));
test('search can be combined with open status', () => assert.deepEqual(searchCourses('React', 'true').map((c) => c.id), [1]));
test('search can be combined with closed status', () => assert.deepEqual(searchCourses('React', 'false').map((c) => c.id), [5]));
test('an unmatched search returns an empty list', () => assert.deepEqual(searchCourses('ZZZZ-NO-COURSE'), []));
test('invalid status is rejected during search too', () => assert.throws(() => searchCourses('React', 'yes'), hasStatus(400)));

test('health controller responds with 200 and an active message', () => {
  const res = responseStub(); getHealth({}, res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok'); assert.ok(res.body.message.length > 0);
});
test('center controller responds with the contact data', () => {
  const res = responseStub(); getCenter({}, res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.data, center);
});
test('list controller wraps data and the correct total', () => {
  const res = responseStub(); getCourses({ query: { status: 'true' } }, res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.success, true);
  assert.equal(res.body.total, 5); assert.equal(res.body.total, res.body.data.length);
});
test('detail controller returns the matching numeric id', () => {
  const res = responseStub(); getCourseDetail({ params: { id: '1' } }, res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.data.id, 1);
});
test('search controller returns successful empty data for no matches', () => {
  const res = responseStub(); searchCourse({ query: { name: 'ZZZZ-NO-COURSE' } }, res);
  assert.equal(res.statusCode, 200); assert.deepEqual(res.body, { success: true, total: 0, data: [] });
});
test('detail controller propagates a not-found error', () => {
  assert.throws(() => getCourseDetail({ params: { id: '999999' } }, responseStub()), hasStatus(404));
});
test('notFound returns a JSON error envelope', () => {
  const res = responseStub(); notFound({ method: 'GET', path: '/missing' }, res);
  assert.equal(res.statusCode, 404); assert.equal(res.body.success, false);
  assert.match(res.body.message, /GET \/missing/);
});
test('error middleware preserves expected errors without a stack trace', () => {
  const res = responseStub(); errorHandler(new HttpError(400, 'Invalid input'), {}, res, () => {});
  assert.equal(res.statusCode, 400); assert.deepEqual(res.body, { success: false, message: 'Invalid input' });
});
test('malformed URL errors produce JSON 400', () => {
  const res = responseStub(); errorHandler(new URIError('bad escape'), {}, res, () => {});
  assert.equal(res.statusCode, 400); assert.equal(res.body.success, false);
});
test('unexpected errors produce a generic JSON 500 without exposing internals', () => {
  const log = mock.method(console, 'error', () => {});
  try {
    const res = responseStub(); errorHandler(new Error('secret internal detail'), {}, res, () => {});
    assert.equal(res.statusCode, 500); assert.equal(res.body.success, false);
    assert.ok(!res.body.message.includes('secret')); assert.equal(log.mock.callCount(), 1);
  } finally { log.mock.restore(); }
});
test('errors after headers have been sent are forwarded to Express', () => {
  const error = new Error('late'); const res = responseStub(); res.headersSent = true;
  let forwarded; errorHandler(error, {}, res, (value) => { forwarded = value; });
  assert.equal(forwarded, error); assert.equal(res.body, undefined);
});
test('CORS allows public GET requests to continue', () => {
  const res = responseStub(); let called = false;
  publicReadOnlyCors({ method: 'GET' }, res, () => { called = true; });
  assert.equal(res.headers['Access-Control-Allow-Origin'], '*'); assert.equal(called, true);
});
test('CORS preflight returns 204 without running route handlers', () => {
  const res = responseStub(); let called = false;
  publicReadOnlyCors({ method: 'OPTIONS' }, res, () => { called = true; });
  assert.equal(res.statusCode, 204); assert.equal(called, false);
  assert.equal(res.headers['Access-Control-Allow-Methods'], 'GET, HEAD, OPTIONS');
});
test('port defaults to 3000', () => assert.equal(parsePort(), 3000));
for (const input of ['1', '3000', '10000', '65535']) {
  test(`port accepts ${input}`, () => assert.equal(parsePort(input), Number(input)));
}
for (const input of ['', '0', '-1', '65536', '3000abc', '1.5']) {
  test(`port rejects ${JSON.stringify(input)}`, () => assert.throws(() => parsePort(input)));
}
