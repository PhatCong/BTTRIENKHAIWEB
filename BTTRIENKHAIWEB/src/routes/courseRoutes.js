import { Router } from 'express';
import { getCourses, getCourseDetail, searchCourse } from '../controllers/courseController.js';

const router = Router();
router.get('/', getCourses);
// IMPORTANT: keep /search before /:id, otherwise "search" becomes an id.
router.get('/search', searchCourse);
router.get('/:id', getCourseDetail);

export default router;
