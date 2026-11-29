import { Router } from 'express';
import { getMe, updateMe } from '../controllers/usuario.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { actualizarPerfilSchema } from '../schemas/usuarioSchema.js';

const router = Router();

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, validate({ body: actualizarPerfilSchema }), updateMe);

export default router;
