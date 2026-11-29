import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import authRoutes from './auth.routes.js';
import cursoRoutes from './curso.routes.js';
import inscripcionRoutes from './inscripcion.routes.js';
import instructorRoutes from './instructor.routes.js';
import leccionRoutes from './leccion.routes.js';
import preguntaRoutes from './pregunta.routes.js';
import usuarioRoutes from './usuario.routes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/users', usuarioRoutes);
router.use('/cursos', cursoRoutes);
router.use('/instructor', instructorRoutes);
router.use('/inscripciones', inscripcionRoutes);
router.use('/lecciones', leccionRoutes);
router.use('/preguntas', preguntaRoutes);

export default router;
