// En tu archivo src/models/Salida.ts

import mongoose, { Schema, Document } from 'mongoose';

export interface ISalida extends Document {
  numeroFactura: string;
  fecha: Date;
  cliente: string;
  producto: string;
  productoId: Schema.Types.ObjectId; // <-- Propiedad agregada
  cantidad: number;
  precioUnitario: number;
  importe: number;
  total: number;
}

const salidaSchema = new Schema<ISalida>({
  numeroFactura: { type: String, required: true },
  fecha: { type: Date, required: true },
  cliente: { type: String, required: true },
  producto: { type: String, required: true },
  productoId: { type: Schema.Types.ObjectId, ref: 'Producto', required: true }, // <-- Campo agregado
  cantidad: { type: Number, required: true },
  precioUnitario: { type: Number, required: true },
  importe: { type: Number, required: true },
  total: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model<ISalida>('Salida', salidaSchema);