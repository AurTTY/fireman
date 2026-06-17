import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITokenBlacklist extends Document {
  jti: string;
  expiresAt: Date;
}

const TokenBlacklistSchema = new Schema<ITokenBlacklist>({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

const TokenBlacklist: Model<ITokenBlacklist> =
  mongoose.models.TokenBlacklist ||
  mongoose.model<ITokenBlacklist>('TokenBlacklist', TokenBlacklistSchema);

export default TokenBlacklist;
