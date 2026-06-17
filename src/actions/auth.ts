'use server';

import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import {
  hashPassword,
  comparePassword,
  createToken,
  setAuthCookie,
  clearAuthCookie,
  getSession,
  blacklistToken,
} from '@/lib/auth';
import { loginSchema, registerSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage } from '@/lib/utils';
import { COOKIE_NAME } from '@/lib/auth';
import { cookies } from 'next/headers';
import type { JwtPayload } from '@/types';

export async function loginAction(formData: FormData) {
  try {
    const raw = {
      email: formData.get('email') as string,
      senha: formData.get('senha') as string,
    };

    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() });

    if (!user || !user.ativo) {
      return actionResult(undefined, 'Email ou senha inválidos');
    }

    const valid = await comparePassword(parsed.data.senha, user.senha);
    if (!valid) {
      return actionResult(undefined, 'Email ou senha inválidos');
    }

    const sessionUser = {
      id: user._id.toString(),
      nome: user.nome,
      email: user.email,
      role: user.role,
      equipe: user.equipe,
    };

    const token = createToken(sessionUser);
    await setAuthCookie(token);

    return actionResult({ role: user.role });
  } catch (error) {
    console.error('[loginAction]', error);
    if (error instanceof Error && error.message.includes('Mongo')) {
      return actionResult(undefined, 'Erro de conexão com o banco de dados. Tente novamente.');
    }
    return actionResult(undefined, 'Erro ao fazer login');
  }
}

export async function registerAction(formData: FormData) {
  try {
    // Verificar se o usuário logado é ADMIN
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return actionResult(undefined, 'Apenas administradores podem cadastrar usuários');
    }

    const raw = {
      nome: formData.get('nome') as string,
      email: formData.get('email') as string,
      senha: formData.get('senha') as string,
      confirmarSenha: formData.get('confirmarSenha') as string,
      cpf: (formData.get('cpf') as string) || undefined,
      equipe: (formData.get('equipe') as string) || undefined,
    };

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      return actionResult(undefined, 'Email já cadastrado');
    }

    const senhaHash = await hashPassword(parsed.data.senha);

    await User.create({
      nome: parsed.data.nome,
      email: parsed.data.email.toLowerCase(),
      senha: senhaHash,
      role: 'BOMBEIRO',
      equipe: parsed.data.equipe,
      cpf: parsed.data.cpf?.replace(/\D/g, ''),
      ativo: true,
    });

    return actionResult({ message: 'Cadastro realizado com sucesso' });
  } catch (error) {
    console.error('[registerAction]', error);
    return actionResult(undefined, 'Erro ao cadastrar usuário');
  }
}

export async function logoutAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (token) {
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'fallback-secret'
        ) as JwtPayload;
        const exp = decoded.exp || Math.floor(Date.now() / 1000) + 86400;
        await blacklistToken(decoded.jti, exp);
      } catch {
        // token inválido, apenas limpa cookie
      }
    }

    await clearAuthCookie();
    return actionResult({ message: 'Logout realizado' });
  } catch (error) {
    console.error('[logoutAction]', error);
    await clearAuthCookie();
    return actionResult({ message: 'Logout realizado' });
  }
}

export async function getCurrentUserAction() {
  'use server';
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    return actionResult(session);
  } catch {
    return actionResult(undefined, 'Erro ao obter sessão');
  }
}
