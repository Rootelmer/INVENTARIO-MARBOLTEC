// src/routes/salida.routes.ts
import { Router } from 'express';
import {
  crearSalida,
  obtenerSalidas,
  actualizarSalida,
  eliminarSalida,
  obtenerSugerenciasProductos,
  obtenerPrecioVenta,
  verificarExistencia,
  obtenerEntradasProducto,
  actualizarExistencia
} from '../controllers/salida.controller';
import Salida from '../models/Salida';
import { authMiddleware } from '../middleware/authMiddleware'; // <-- Importa el middleware de autenticación

const router = Router();

// CRUD de salidas con protección de ruta
router.post('/', authMiddleware, crearSalida);
router.get('/', authMiddleware, obtenerSalidas);
router.put('/:id', authMiddleware, actualizarSalida);
router.delete('/:id', authMiddleware, eliminarSalida); // <-- Aplica el middleware aquí

// Autocompletado y precios
router.get('/sugerencias/productos', authMiddleware, obtenerSugerenciasProductos);
router.get('/precio-venta/:productoId', authMiddleware, obtenerPrecioVenta);

// Verificar existencia de un producto
router.get('/verificar-existencia/:productoId', authMiddleware, verificarExistencia);

// Obtener entradas de un producto (para FIFO)
router.get('/entradas-producto/:productoId', authMiddleware, obtenerEntradasProducto);

// Actualizar existencia (FIFO)
router.put('/actualizar-existencia/:productoId', authMiddleware, actualizarExistencia);

// Obtener el último número de factura
router.get('/ultimo-numero-factura', authMiddleware, async (req, res) => {
  try {
    const ultima = await Salida.findOne().sort({ numeroFactura: -1 });

    if (!ultima) {
      return res.json({ numeroFactura: 'F0001' });
    }

    const ultimoNumero = ultima.numeroFactura.replace('F', '');
    const nuevoNumero = parseInt(ultimoNumero) + 1;
    const numeroFormateado = 'F' + String(nuevoNumero).padStart(4, '0');

    res.json({ numeroFactura: numeroFormateado });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener el último número' });
  }
});

export default router;