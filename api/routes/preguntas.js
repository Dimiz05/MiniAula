import { Router } from 'express';
import { actualizar, eliminar } from '../controllers/pregunta.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { exigirPreguntaPropia } from '../middlewares/recurso.js';
import { validate } from '../middlewares/validate.js';
import {
  actualizarPreguntaSchema,
  preguntaIdParamsSchema,
} from '../schemas/pregunta.js';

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
