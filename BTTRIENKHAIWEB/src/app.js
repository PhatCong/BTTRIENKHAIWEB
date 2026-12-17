import express from 'express';
import { getHealth } from './controllers/healthController.js';
import { getCenter } from './controllers/centerController.js';
import courseRoutes from './routes/courseRoutes.js';
import publicReadOnlyCors from './middleware/publicReadOnlyCors.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
app.disable('x-powered-by');
app.set('query parser', 'simple');
app.set('json spaces', 2);
app.use(publicReadOnlyCors);

// Convenience endpoint only; the assignment does not require a frontend.
app.get('/', (_req, res) => res.status(200).json({
  success: true,
  message: 'Backend Trung tâm Tin học',
  endpoints: {
    health: '/health',
    center: '/api/center',
    courses: '/api/courses',
    openCourses: '/api/courses?status=true',
    courseDetail: '/api/courses/1',
    search: '/api/courses/search?name=React'
  }
}));

app.get('/health', getHealth);
app.get('/api/center', getCenter);
app.use('/api/courses', courseRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
