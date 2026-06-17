'use server';

import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getSession, hashPassword } from '@/lib/auth';
import { usuarioSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage } from '@/lib/utils';
import { hasPermission } from '@/lib/permissions';
import { PAGINACAO_LIMITE } from '@/lib/constants';
import { revalidatePath } from 'next/cache';

export async function criarUsuarioAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_usuarios')) {
      return actionResult(undefined, 'Acesso negado');
    }

    const parsed = usuarioSchema.safeParse({
      nome: formData.get('nome'),
      email: formData.get('email'),
      role: formData.get('role'),
      equipe: formData.get('equipe') || undefined,
      cpf: formData.get('cpf') || undefined,
    });

    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    const senha = formData.get('senha') as string;
    if (!senha || senha.length < 6) {
      return actionResult(undefined, 'Senha deve ter no mínimo 6 caracteres');
    }

    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      return actionResult(undefined, 'Email já cadastrado');
    }

    const senhaHash = await hashPassword(senha);

    const user = await User.create({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      senha: senhaHash,
      cpf: parsed.data.cpf?.replace(/\D/g, ''),
      ativo: true,
    });

    revalidatePath('/usuarios');
    return actionResult({ id: user._id.toString() });
  } catch (error) {
    console.error('[criarUsuarioAction]', error);
    return actionResult(undefined, 'Erro ao criar usuário');
  }
}

export async function atualizarUsuarioAction(id: string, formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_usuarios')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) return actionResult(undefined, 'Usuário não encontrado');

    if (formData.get('nome')) user.nome = formData.get('nome') as string;
    if (formData.get('role')) user.role = formData.get('role') as 'ADMIN' | 'SUPERVISOR' | 'BOMBEIRO';
    if (formData.get('equipe')) user.equipe = formData.get('equipe') as typeof user.equipe;
    if (formData.has('ativo')) user.ativo = formData.get('ativo') === 'true';

    const senha = formData.get('senha') as string;
    if (senha && senha.length >= 6) {
      user.senha = await hashPassword(senha);
    }

    await user.save();
    revalidatePath('/usuarios');
    return actionResult({ id });
  } catch (error) {
    console.error('[atualizarUsuarioAction]', error);
    return actionResult(undefined, 'Erro ao atualizar usuário');
  }
}

export async function getUsuariosAction(params: {
  page?: number;
  search?: string;
}) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_usuarios')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();

    const page = params.page || 1;
    const filter: Record<string, unknown> = {};

    if (params.search) {
      filter.$or = [
        { nome: { $regex: params.search, $options: 'i' } },
        { email: { $regex: params.search, $options: 'i' } },
      ];
    }

    const [usuarios, total] = await Promise.all([
      User.find(filter)
        .select('-senha')
        .sort({ nome: 1 })
        .skip((page - 1) * PAGINACAO_LIMITE)
        .limit(PAGINACAO_LIMITE)
        .lean(),
      User.countDocuments(filter),
    ]);

    return actionResult({
      usuarios: usuarios.map((u) => ({
        ...u,
        _id: u._id.toString(),
      })),
      total,
      pages: Math.ceil(total / PAGINACAO_LIMITE),
      page,
    });
  } catch (error) {
    console.error('[getUsuariosAction]', error);
    return actionResult(undefined, 'Erro ao buscar usuários');
  }
}
