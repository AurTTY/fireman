import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMovimentacaoMaterial extends Document {
  materialId: mongoose.Types.ObjectId;
  materialNome: string;
  tipo: 'entrada' | 'saida';
  quantidade: number;
  quantidadeAnterior: number;
  quantidadeNova: number;
  responsavelId: mongoose.Types.ObjectId;
  responsavelNome: string;
  observacao?: string;
  data: Date;
  createdAt: Date;
}

const MovimentacaoSchema = new Schema<IMovimentacaoMaterial>(
  {
    materialId: {
      type: Schema.Types.ObjectId,
      ref: 'Material',
      required: true,
      index: true,
    },
    materialNome: { type: String, required: true },
    tipo: { type: String, enum: ['entrada', 'saida'], required: true },
    quantidade: { type: Number, required: true, min: 1 },
    quantidadeAnterior: { type: Number, required: true },
    quantidadeNova: { type: Number, required: true },
    responsavelId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    responsavelNome: { type: String, required: true },
    observacao: { type: String },
    data: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

MovimentacaoSchema.index({ materialId: 1, data: -1 });

const MovimentacaoMaterial: Model<IMovimentacaoMaterial> =
  mongoose.models.MovimentacaoMaterial ||
  mongoose.model<IMovimentacaoMaterial>(
    'MovimentacaoMaterial',
    MovimentacaoSchema
  );

export default MovimentacaoMaterial;
