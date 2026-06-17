import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { connectDB } from './mongodb';
import TokenBlacklist from '@/models/TokenBlacklist';
import User from '@/models/User';
import type { JwtPayload, SessionUser } from '@/types';
import { SESSAO_INATIVIDADE_MS, JWT_EXPIRACAO } from './constants';
import { generateJti } from './utils';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const COOKIE_NAME = 'bombeiros_token';

function getSecretKey() {
  return new TextEncoder().encode(JWT_SECRET);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(user: SessionUser): string {
  const jti = generateJti();
  const payload: JwtPayload = {
    ...user,
    lastActivity: Date.now(),
    jti,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRACAO });
}

export async function verifyTokenEdge(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export async function isTokenBlacklisted(jti: string): Promise<boolean> {
  await connectDB();
  const found = await TokenBlacklist.findOne({ jti });
  return !!found;
}

export async function blacklistToken(jti: string, exp: number): Promise<void> {
  await connectDB();
  const expiresAt = new Date(exp * 1000);
  await TokenBlacklist.findOneAndUpdate(
    { jti },
    { jti, expiresAt },
    { upsert: true }
  );
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (Date.now() - decoded.lastActivity > SESSAO_INATIVIDADE_MS) {
      return null;
    }

    const blacklisted = await isTokenBlacklisted(decoded.jti);
    if (blacklisted) return null;

    const user = await User.findById(decoded.id).select('-senha');
    if (!user || !user.ativo) return null;

    return {
      id: user._id.toString(),
      nome: user.nome,
      email: user.email,
      role: user.role,
      equipe: user.equipe,
    };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60,
    path: '/',
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function refreshActivity(token: string): Promise<string | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (Date.now() - decoded.lastActivity > SESSAO_INATIVIDADE_MS) {
      return null;
    }

    const blacklisted = await isTokenBlacklisted(decoded.jti);
    if (blacklisted) return null;

    const newToken = createToken({
      id: decoded.id,
      nome: decoded.nome,
      email: decoded.email,
      role: decoded.role,
      equipe: decoded.equipe,
    });

    return newToken;
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
