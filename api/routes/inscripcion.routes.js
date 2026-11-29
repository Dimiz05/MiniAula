import { Router } from 'express';
import { listarMias } from '../controllers/inscripcion.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/mias', authenticate, authorize('estudiante'), listarMias);

export default router;
