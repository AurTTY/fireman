import mongoose, { Schema, Document, Model } from 'mongoose';
import type { MaterialStatus } from '@/types';

export interface IMaterial extends Document {
  nome: string;
  quantidade: number;
  quantidadeMinima: number;
  validade: Date;
  unidade: string;
  status: MaterialStatus;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MaterialSchema = new Schema<IMaterial>(
  {
    nome: { type: String, required: [true, 'Nome é obrigatório'], trim: true },
    quantidade: {
      type: Number,
      required: true,
      min: [0, 'Quantidade não pode ser negativa'],
    },
    quantidadeMinima: {
      type: Number,
      required: true,
      min: [1, 'Quantidade mínima deve ser maior que 0'],
    },
    validade: { type: Date, required: true, index: true },
    unidade: { type: String, default: 'un' },
    status: {
      type: String,
      enum: ['OK', 'BAIXO', 'VENCIDO'],
      default: 'OK',
      index: true,
    },
    ativo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

MaterialSchema.index({ status: 1, ativo: 1 });

const Material: Model<IMaterial> =
  mongoose.models.Material ||
  mongoose.model<IMaterial>('Material', MaterialSchema);

export default Material;
