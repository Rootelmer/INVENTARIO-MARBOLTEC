import { Request, Response } from 'express';
import Categoria from '../models/Categoria';
import { Producto } from '../models/Producto';
import { Proveedor } from '../models/Proveedor';
import Salida from '../models/Salida';
import Entrada from '../models/Entrada';
import Servicio from '../models/Servicio';

export const getDashboardStats = async (_req: Request, res: Response) => {
  try {
    const totalProductos = await Producto.countDocuments();
    const totalProveedores = await Proveedor.countDocuments();
    const totalSalidas = await Salida.countDocuments();
    const totalEntradas = await Entrada.countDocuments();
    const totalServicios = await Servicio.countDocuments();
    const totalCategorias = await Categoria.countDocuments();

    // Lógica para existencias totales
    const existenciaTotal = await Entrada.aggregate([
      { $group: { _id: null, total: { $sum: '$existenciaActual' } } }
    ]);
    const totalExistencias = existenciaTotal[0]?.total || 0;

    // Lógica para productos sin existencias
    const productosSinStock = await Producto.aggregate([
      {
        $lookup: {
          from: 'entradas',
          localField: '_id',
          foreignField: 'producto',
          as: 'entradas'
        }
      },
      {
        $project: {
          nombre: 1,
          totalExistencia: { $sum: '$entradas.existenciaActual' }
        }
      },
      {
        $match: {
          totalExistencia: { $eq: 0 }
        }
      }
    ]);

    res.json({
      productos: totalProductos,
      proveedores: totalProveedores,
      salidas: totalSalidas,
      entradas: totalEntradas,
      servicios: totalServicios,
      categorias: totalCategorias,
      existencias: totalExistencias,
      productosCriticos: productosSinStock.length,
      // Aquí puedes agregar más métricas como ventas del mes, productos populares, etc.
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del dashboard:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};