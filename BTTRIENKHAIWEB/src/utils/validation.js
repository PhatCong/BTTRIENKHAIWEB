import HttpError from './HttpError.js';

/** Query values arrive as strings, not booleans. Reject duplicate values. */
export function parseStatus(value) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Tham số status chỉ được xuất hiện một lần.');
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  throw new HttpError(400, 'Tham số status phải là true hoặc false.');
}

/** Strict integer parsing: do not accept strings such as "1abc" or "1.5". */
export function parseCourseId(value) {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) {
    throw new HttpError(400, 'Mã khóa học phải là số nguyên dương.');
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    throw new HttpError(400, 'Mã khóa học vượt quá phạm vi số nguyên an toàn.');
  }
  return id;
}

/** Search is case-insensitive, but does not remove Vietnamese diacritics. */
export function parseSearchName(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, 'Vui lòng cung cấp một từ khóa name không rỗng.');
  }
  return value.trim().normalize('NFC').toLocaleLowerCase('vi');
}

/** Validate PORT before starting the HTTP server. */
export function parsePort(value = '3000') {
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) {
    throw new Error('PORT phải là số nguyên từ 1 đến 65535.');
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT phải là số nguyên từ 1 đến 65535.');
  }
  return port;
}
