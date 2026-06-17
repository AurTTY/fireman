import mongoose, { Schema, Document, Model } from 'mongoose';
import type { ChecklistTipo, Equipe, ItemStatus } from '@/types';

export interface IChecklistItem {
  descricao: string;
  status: ItemStatus;
  observacao?: string;
  foto?: string;
}

export interface IChecklist extends Document {
  tipo: ChecklistTipo;
  equipe: Equipe;
  responsavelId: mongoose.Types.ObjectId;
  responsavelNome: string;
  data: Date;
  status: 'em_andamento' | 'finalizado';
  itens: IChecklistItem[];
  finalizadoEm?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ChecklistItemSchema = new Schema<IChecklistItem>(
  {
    descricao: { type: String, required: true },
    status: {
      type: String,
      enum: ['OK', 'ATENCAO', 'PROBLEMA'],
      required: true,
    },
    observacao: { type: String },
    foto: { type: String },
  },
  { _id: false }
);

const ChecklistSchema = new Schema<IChecklist>(
  {
    tipo: {
      type: String,
      enum: [
        'extintor',
        'mangueira',
        'alarme',
        'luminaria',
        'bomba',
        'hidrante',
        'sprinkler',
      ],
      required: true,
      index: true,
    },
    equipe: {
      type: String,
      enum: [
        'Equipe Luiz Felipe & Eliada',
        'Equipe Erica & Erick França',
      ],
      required: true,
      index: true,
    },
    responsavelId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    responsavelNome: { type: String, required: true },
    data: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['em_andamento', 'finalizado'],
      default: 'em_andamento',
      index: true,
    },
    itens: [ChecklistItemSchema],
    finalizadoEm: { type: Date },
  },
  { timestamps: true }
);

ChecklistSchema.index({ equipe: 1, tipo: 1 });
ChecklistSchema.index({ data: -1 });

const Checklist: Model<IChecklist> =
  mongoose.models.Checklist ||
  mongoose.model<IChecklist>('Checklist', ChecklistSchema);

export default Checklist;
