import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRegistroTecnico extends Document {
  tipoOcorrencia: string;
  descricao: string;
  equipamento: string;
  fotos: string[];
  responsavelId: mongoose.Types.ObjectId;
  responsavelNome: string;
  data: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RegistroTecnicoSchema = new Schema<IRegistroTecnico>(
  {
    tipoOcorrencia: {
      type: String,
      required: [true, 'Tipo de ocorrência é obrigatório'],
    },
    descricao: {
      type: String,
      required: [true, 'Descrição técnica é obrigatória'],
      minlength: [50, 'Descrição deve ter no mínimo 50 caracteres'],
    },
    equipamento: {
      type: String,
      required: [true, 'Equipamento é obrigatório'],
      index: true,
    },
    fotos: {
      type: [String],
      required: true,
      validate: [(v: string[]) => v.length >= 1, 'Foto é obrigatória'],
    },
    responsavelId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    responsavelNome: { type: String, required: true },
    data: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

RegistroTecnicoSchema.index({ equipamento: 1, data: -1 });

const RegistroTecnico: Model<IRegistroTecnico> =
  mongoose.models.RegistroTecnico ||
  mongoose.model<IRegistroTecnico>('RegistroTecnico', RegistroTecnicoSchema);

export default RegistroTecnico;
