import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import institutionRoutes from './institution.routes.js';
import userRoutes from './user.routes.js';
import academicRoutes from './academic.routes.js';
import directoryRoutes from './directory.routes.js';
import attendanceRoutes from './attendance.routes.js';
import examsRoutes from './exams.routes.js';
import assignmentsRoutes from './assignments.routes.js';
import timetableRoutes from './timetable.routes.js';
import feesRoutes from './fees.routes.js';
import notificationsRoutes from './notifications.routes.js';
import aiRoutes from './ai.routes.js';
import governanceRoutes from './governance.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/institutions', institutionRoutes);
router.use('/users', userRoutes);
router.use('/academic', academicRoutes);
router.use('/exams', examsRoutes);
router.use('/assignments', assignmentsRoutes);
router.use('/timetable', timetableRoutes);
router.use('/fees', feesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/ai', aiRoutes);
router.use('/', governanceRoutes);
router.use('/', directoryRoutes);
router.use('/', attendanceRoutes);

export default router;
