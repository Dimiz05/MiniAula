import { Router, raw } from 'express';
import {
  actualizar,
  actualizarEstado,
  analiticas,
  archivar,
  crear,
  detalle,
  detallePropio,
  eliminar,
  listar,
  metricas,
  misCursos,
  publicar,
} from '../controllers/curso.controller.js';
import {
  estudiantesCurso,
  inscribir,
  obtenerProgreso,
  obtenerTemario,
} from '../controllers/inscripcion.controller.js';
import {
  crear as crearLeccion,
  reordenar as reordenarLecciones,
} from '../controllers/leccion.controller.js';
import {
  eliminar as eliminarPortada,
  subir as subirPortada,
} from '../controllers/portada.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { exigirCursoPropio, validarImagenPortada } from '../middlewares/recurso.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  actualizarCursoSchema,
  actualizarEstadoCursoSchema,
  catalogoQuerySchema,
  crearCursoSchema,
  cursoIdParamsSchema,
} from '../schemas/cursoSchema.js';
import {
  crearLeccionSchema,
  reordenarLeccionesSchema,
} from '../schemas/leccionSchema.js';

const router = Router();

// Own-course routes must be registered before the public /:id route.
router.get('/mios', authenticate, authorize('instructor'), misCursos);
router.get('/mios/metricas', authenticate, authorize('instructor'), metricas);
router.get(
  '/mios/:id/analiticas',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  analiticas,
);
router.get(
  '/mios/:id/estudiantes',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  estudiantesCurso,
);
router.get(
  '/mios/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  detallePropio,
);
router.post(
  '/:id/inscripcion',
  authenticate,
  authorize('estudiante'),
  validate({ params: cursoIdParamsSchema }),
  inscribir,
);
router.get(
  '/:id/temario',
  authenticate,
  authorize('estudiante'),
  validate({ params: cursoIdParamsSchema }),
  obtenerTemario,
);
router.get(
  '/:id/progreso',
  authenticate,
  authorize('estudiante'),
  validate({ params: cursoIdParamsSchema }),
  obtenerProgreso,
);
router.post(
  '/:id/portada',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  raw({ type: () => true, limit: '5mb' }),
  validarImagenPortada,
  exigirCursoPropio,
  subirPortada,
);
router.delete(
  '/:id/portada',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  eliminarPortada,
);
router.post(
  '/:id/lecciones',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema, body: crearLeccionSchema }),
  exigirCursoPropio,
  crearLeccion,
);
router.patch(
  '/:id/lecciones/orden',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema, body: reordenarLeccionesSchema }),
  exigirCursoPropio,
  reordenarLecciones,
);
router.post(
  '/',
  authenticate,
  authorize('instructor'),
  validate({ body: crearCursoSchema }),
  crear,
);
router.put(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema, body: actualizarCursoSchema }),
  exigirCursoPropio,
  actualizar,
);
router.patch(
  '/:id/publicar',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  publicar,
);
router.patch(
  '/:id/archivar',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  archivar,
);
router.patch(
  '/:id/estado',
  authenticate,
  authorize('instructor'),
  validate({
    params: cursoIdParamsSchema,
    body: actualizarEstadoCursoSchema,
  }),
  exigirCursoPropio,
  actualizarEstado,
);
router.delete(
  '/:id',
  authenticate,
  authorize('instructor'),
  validate({ params: cursoIdParamsSchema }),
  exigirCursoPropio,
  eliminar,
);

router.get('/', validate({ query: catalogoQuerySchema }), listar);
router.get('/:id', validate({ params: cursoIdParamsSchema }), detalle);

export default router;
