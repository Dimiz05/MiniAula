import { Router } from 'express';
import { actualizar, eliminar } from '../controllers/pregunta.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { exigirPreguntaPropia } from '../middlewares/recurso.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  actualizarPreguntaSchema,
  preguntaIdParamsSchema,
} from '../schemas/preguntaSchema.js';

const router = Router();

router.put(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: preguntaIdParamsSchema, body: actualizarPreguntaSchema }),
  exigirPreguntaPropia,
  actualizar,
);
router.delete(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: preguntaIdParamsSchema }),
  exigirPreguntaPropia,
  eliminar,
);

export default router;
