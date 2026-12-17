import courses from '../data/courses.js';
import HttpError from '../utils/HttpError.js';
import { parseStatus, parseCourseId, parseSearchName } from '../utils/validation.js';

/** Get all courses, or filter by the string query parameter status. */
export function listCourses(statusQuery) {
  const status = parseStatus(statusQuery);
  return courses.filter((course) => status === undefined || course.status === status);
}

/** Find one course by a validated numeric URL parameter. */
export function getCourseById(idParam) {
  const id = parseCourseId(idParam);
  const course = courses.find((item) => item.id === id);
  if (!course) {
    throw new HttpError(404, `Không tìm thấy khóa học có mã ${id}.`);
  }
  return course;
}

/** Case-insensitive substring matching, optionally combined with status. */
export function searchCourses(nameQuery, statusQuery) {
  const name = parseSearchName(nameQuery);
  return listCourses(statusQuery).filter((course) =>
    course.courseName.normalize('NFC').toLocaleLowerCase('vi').includes(name)
  );
}
