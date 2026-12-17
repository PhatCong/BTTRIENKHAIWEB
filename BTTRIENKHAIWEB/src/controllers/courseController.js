import { listCourses, getCourseById, searchCourses } from '../services/courseService.js';

export function getCourses(req, res) {
  const data = listCourses(req.query.status);
  return res.status(200).json({ success: true, total: data.length, data });
}

export function getCourseDetail(req, res) {
  const data = getCourseById(req.params.id);
  return res.status(200).json({ success: true, data });
}

export function searchCourse(req, res) {
  const data = searchCourses(req.query.name, req.query.status);
  return res.status(200).json({ success: true, total: data.length, data });
}
