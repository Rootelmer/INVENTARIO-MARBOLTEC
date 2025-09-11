import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller';

const router = Router();

// Ruta para obtener todas las estadísticas del dashboard
router.get('/dashboard/stats', getDashboardStats);

export default router;