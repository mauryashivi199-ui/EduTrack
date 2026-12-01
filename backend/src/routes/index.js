import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import institutionRoutes from './institution.routes.js';
import userRoutes from './user.routes.js';
import academicRoutes from './academic.routes.js';
import directoryRoutes from './directory.routes.js';
import attendanceRoutes from './attendance.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/institutions', institutionRoutes);
router.use('/users', userRoutes);
router.use('/academic', academicRoutes);
router.use('/', directoryRoutes);
router.use('/', attendanceRoutes);

export default router;
