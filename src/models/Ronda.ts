import mongoose, { Schema, Document, Model } from 'mongoose';
import type { RondaStatus } from '@/types';

export interface IRonda extends Document {
  bombeiroId: mongoose.Types.ObjectId;
  bombeiroNome: string;
  setor: string;
  status: RondaStatus;
  data: Date;
  horaInicio: Date;
  horaFim?: Date;
  tempoTotal?: number;
  observacoes?: string;
  fotos: string[];
  alertaTempoExcedido: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RondaSchema = new Schema<IRonda>(
  {
    bombeiroId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bombeiroNome: { type: String, required: true },
    setor: { type: String, required: [true, 'Setor/área é obrigatório'] },
    status: {
      type: String,
      enum: ['em_andamento', 'finalizada'],
      default: 'em_andamento',
      index: true,
    },
    data: { type: Date, required: true, index: true },
    horaInicio: { type: Date, required: true },
    horaFim: { type: Date },
    tempoTotal: { type: Number },
    observacoes: { type: String },
    fotos: [{ type: String }],
    alertaTempoExcedido: { type: Boolean, default: false },
  },
  { timestamps: true }
);

RondaSchema.index({ bombeiroId: 1, status: 1 });
RondaSchema.index({ data: -1 });

const Ronda: Model<IRonda> =
  mongoose.models.Ronda || mongoose.model<IRonda>('Ronda', RondaSchema);

export default Ronda;
