'use server';

import { connectDB } from '@/lib/mongodb';
import Checklist from '@/models/Checklist';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';
import { checklistSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage } from '@/lib/utils';
import {
  canAccessChecklistTipo,
  getEquipeForChecklistTipo,
  hasPermission,
} from '@/lib/permissions';
import {
  CHECKLIST_ITENS_PADRAO,
  PAGINACAO_LIMITE,
} from '@/lib/constants';
import { compressImage } from '@/lib/image';
import { invalidateCache } from '@/lib/cache';
import { revalidatePath } from 'next/cache';
import type { ChecklistTipo } from '@/types';

export async function criarChecklistAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    const tipo = formData.get('tipo') as ChecklistTipo;
    const itensRaw = formData.get('itens') as string;
    const itens = JSON.parse(itensRaw);

    const parsed = checklistSchema.safeParse({ tipo, itens });
    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    if (!canAccessChecklistTipo(session, tipo)) {
      return actionResult(undefined, 'Acesso negado: checklist não permitido para sua equipe');
    }

    const equipe = getEquipeForChecklistTipo(tipo);
    if (!equipe) {
      return actionResult(undefined, 'Tipo de checklist inválido');
    }

    for (const item of parsed.data.itens) {
      if (item.status === 'PROBLEMA') {
        if (!item.observacao) {
          return actionResult(undefined, 'Observação é obrigatória para itens com PROBLEMA');
        }
        if (!item.foto) {
          return actionResult(undefined, 'Foto é obrigatória para itens com PROBLEMA');
        }
      }
    }

    const itensProcessados = await Promise.all(
      parsed.data.itens.map(async (item) => ({
        ...item,
        foto: item.foto ? await compressImage(item.foto) : undefined,
      }))
    );

    const todosPreenchidos = itensProcessados.every((i) => i.status);
    if (!todosPreenchidos) {
      return actionResult(undefined, 'Todos os itens devem ser preenchidos');
    }

    await connectDB();

    const agora = new Date();
    const checklist = await Checklist.create({
      tipo,
      equipe,
      responsavelId: session.id,
      responsavelNome: session.nome,
      data: agora,
      status: 'finalizado',
      itens: itensProcessados,
      finalizadoEm: agora,
    });

    const problemas = itensProcessados.filter((i) => i.status === 'PROBLEMA');
    for (const item of problemas) {
      await Alerta.create({
        tipo: 'checklist',
        nivel: 'VERMELHO',
        titulo: `Problema em checklist de ${tipo}`,
        descricao: item.observacao || item.descricao,
        referenciaId: checklist._id,
        ativo: true,
      });
    }

    invalidateCache('dashboard');
    revalidatePath('/checklists');
    revalidatePath('/dashboard');

    return actionResult({ id: checklist._id.toString() });
  } catch (error) {
    console.error('[criarChecklistAction]', error);
    return actionResult(undefined, 'Erro ao criar checklist');
  }
}

export async function getChecklistsAction(params: {
  page?: number;
  tipo?: string;
  status?: string;
  search?: string;
}) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();

    const page = params.page || 1;
    const filter: Record<string, unknown> = {};

    if (!hasPermission(session, 'ver_todos_checklists')) {
      if (!session.equipe) {
        return actionResult({ checklists: [], total: 0, pages: 0, page });
      }
      filter.equipe = session.equipe;
    }

    if (params.tipo) filter.tipo = params.tipo;
    if (params.status) filter.status = params.status;

    if (params.search) {
      filter.$or = [
        { responsavelNome: { $regex: params.search, $options: 'i' } },
        { tipo: { $regex: params.search, $options: 'i' } },
      ];
    }

    const [checklists, total] = await Promise.all([
      Checklist.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * PAGINACAO_LIMITE)
        .limit(PAGINACAO_LIMITE)
        .select('-itens.foto')
        .lean(),
      Checklist.countDocuments(filter),
    ]);

    return actionResult({
      checklists: checklists.map((c) => ({
        ...c,
        _id: c._id.toString(),
        responsavelId: c.responsavelId.toString(),
      })),
      total,
      pages: Math.ceil(total / PAGINACAO_LIMITE),
      page,
    });
  } catch (error) {
    console.error('[getChecklistsAction]', error);
    return actionResult(undefined, 'Erro ao buscar checklists');
  }
}

export async function getChecklistByIdAction(id: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();
    const checklist = await Checklist.findById(id).lean();
    if (!checklist) return actionResult(undefined, 'Checklist não encontrado');

    if (
      !hasPermission(session, 'ver_todos_checklists') &&
      checklist.equipe !== session.equipe
    ) {
      return actionResult(undefined, 'Acesso negado');
    }

    return actionResult({
      ...checklist,
      _id: checklist._id.toString(),
      responsavelId: checklist.responsavelId.toString(),
    });
  } catch (error) {
    console.error('[getChecklistByIdAction]', error);
    return actionResult(undefined, 'Erro ao buscar checklist');
  }
}

export async function getChecklistTemplateAction(tipo: ChecklistTipo) {
  const session = await getSession();
  if (!session) return actionResult(undefined, 'Não autenticado');

  if (!canAccessChecklistTipo(session, tipo)) {
    return actionResult(undefined, 'Acesso negado');
  }

  return actionResult({
    tipo,
    itens: CHECKLIST_ITENS_PADRAO[tipo].map((descricao) => ({
      descricao,
      status: '',
      observacao: '',
      foto: '',
    })),
  });
}
