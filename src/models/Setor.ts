import mongoose, { Schema, Document } from 'mongoose';

export interface ISetor extends Document {
  nome: string;
  descricao?: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const setorSchema = new Schema<ISetor>(
  {
    nome: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    descricao: {
      type: String,
      default: '',
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Setor || mongoose.model<ISetor>('Setor', setorSchema);
