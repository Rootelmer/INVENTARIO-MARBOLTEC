// src/routes/push.routes.ts
import { Router } from 'express';
import { subscribeToPush } from '../controllers/push.controller';

const router = Router();

// Endpoint para que el frontend envíe la suscripción
router.post('/push-subscribe', subscribeToPush);

export default router;