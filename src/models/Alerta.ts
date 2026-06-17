import mongoose, { Schema, Document, Model } from 'mongoose';
import type { AlertaNivel } from '@/types';

export interface IAlerta extends Document {
  tipo: 'material' | 'checklist' | 'ronda';
  nivel: AlertaNivel;
  titulo: string;
  descricao: string;
  referenciaId?: mongoose.Types.ObjectId;
  confirmado: boolean;
  confirmadoPor?: mongoose.Types.ObjectId;
  confirmadoEm?: Date;
  ativo: boolean;
  createdAt: Date;
}

const AlertaSchema = new Schema<IAlerta>(
  {
    tipo: {
      type: String,
      enum: ['material', 'checklist', 'ronda'],
      required: true,
    },
    nivel: {
      type: String,
      enum: ['AMARELO', 'VERMELHO', 'CRITICO', 'REPOSICAO'],
      required: true,
      index: true,
    },
    titulo: { type: String, required: true },
    descricao: { type: String, required: true },
    referenciaId: { type: Schema.Types.ObjectId },
    confirmado: { type: Boolean, default: false },
    confirmadoPor: { type: Schema.Types.ObjectId, ref: 'User' },
    confirmadoEm: { type: Date },
    ativo: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

AlertaSchema.index({ ativo: 1, nivel: 1 });

const Alerta: Model<IAlerta> =
  mongoose.models.Alerta || mongoose.model<IAlerta>('Alerta', AlertaSchema);

export default Alerta;
