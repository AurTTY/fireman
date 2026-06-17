import mongoose, { Schema, Document, Model } from 'mongoose';
import type { UserRole, Equipe } from '@/types';

export interface IUser extends Document {
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
  equipe?: Equipe;
  cpf?: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    nome: { type: String, required: [true, 'Nome é obrigatório'], trim: true },
    email: {
      type: String,
      required: [true, 'Email é obrigatório'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    senha: { type: String, required: true },
    role: {
      type: String,
      enum: ['ADMIN', 'SUPERVISOR', 'BOMBEIRO'],
      default: 'BOMBEIRO',
    },
    equipe: {
      type: String,
      enum: [
        'Equipe Luiz Felipe & Eliada',
        'Equipe Erica & Erick França',
      ],
    },
    cpf: { type: String, sparse: true },
    ativo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });
UserSchema.index({ equipe: 1 });
UserSchema.index({ role: 1 });

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
