import { Router } from 'express';
import { misCursos, resumen } from '../controllers/curso.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { exigirCursoPropio } from '../middlewares/recurso.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { cursoIdParamsSchema } from '../schemas/cursoSchema.js';

const router = Router();

// Alias del contrato del proyecto para el panel del instructor.
router.use(authenticate, authorize('instructor'));

router.get('/cursos', misCursos);
router.get(
  '/cursos/:id/resumen',
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  resumen,
);

export default router;
