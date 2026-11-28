import { Router } from 'express';
import { registrar as registrarIntento } from '../controllers/intento.js';
import {
  actualizar,
  actualizarCuestionario,
  eliminar,
  obtener,
  obtenerCuestionario,
} from '../controllers/leccion.js';
import { crear as crearPregunta } from '../controllers/pregunta.js';
import { completar } from '../controllers/progreso.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { exigirInscripcionEnLeccion, exigirLeccionPropia } from '../middlewares/recurso.js';
import { validate } from '../middlewares/validate.js';
import { crearIntentoBodySchema } from '../schemas/intento.js';
import {
  actualizarLeccionSchema,
  leccionIdParamsSchema,
} from '../schemas/leccion.js';
import {
  actualizarCuestionarioSchema,
  crearPreguntaSchema,
} from '../schemas/pregunta.js';

import { ACCESO_CUESTIONARIO, ACCESO_LECCION, ACCESO_PROGRESO } from '../services/acceso-leccion.service.js';

const router = Router();

router.get(
  '/:id',
  authenticate,
  authorize('estudiante'),
  validate({ params: leccionIdParamsSchema }),
  exigirInscripcionEnLeccion(ACCESO_LECCION),
  obtener,
);
router.get(
  '/:id/cuestionario',
  authenticate,
  authorize('estudiante'),
  validate({ params: leccionIdParamsSchema }),
  exigirInscripcionEnLeccion(ACCESO_CUESTIONARIO),
  obtenerCuestionario,
);
router.post(
  '/:id/completar',
  authenticate,
  authorize('estudiante'),
  validate({ params: leccionIdParamsSchema }),
  exigirInscripcionEnLeccion(ACCESO_PROGRESO),
  completar,
);
router.post(
  '/:id/intentos',
  authenticate,
  authorize('estudiante'),
  validate({
    params: leccionIdParamsSchema,
    body: crearIntentoBodySchema,
  }),
  exigirInscripcionEnLeccion(ACCESO_CUESTIONARIO),
  registrarIntento,
);
router.post(
  '/:id/preguntas',
  authenticate,
  authorize('instructor'),
  validate({ params: leccionIdParamsSchema, body: crearPreguntaSchema }),
  exigirLeccionPropia,
  crearPregunta,
);
router.patch(
  '/:id/cuestionario',
  authenticate,
  authorize('instructor'),
  validate({ params: leccionIdParamsSchema, body: actualizarCuestionarioSchema }),
  exigirLeccionPropia,
  actualizarCuestionario,
);
router.put(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: leccionIdParamsSchema, body: actualizarLeccionSchema }),
  exigirLeccionPropia,
  actualizar,
);
router.delete(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: leccionIdParamsSchema }),
  exigirLeccionPropia,
  eliminar,
);

export default router;
