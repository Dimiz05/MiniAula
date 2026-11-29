import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { loginRateLimiter, registerRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { loginSchema, registroSchema } from '../schemas/authSchema.js';

const router = Router();

router.post('/register', registerRateLimiter, validate({ body: registroSchema }), register);
router.post('/login', loginRateLimiter, validate({ body: loginSchema }), login);

export default router;
