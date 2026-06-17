'use server';

import { connectDB } from '@/lib/mongodb';
import Setor from '@/models/Setor';
import { getSession } from '@/lib/auth';
import { actionResult } from '@/lib/utils';

export async function getSetoresAction() {
  try {
    await connectDB();
    const setores = await Setor.find({ ativo: true }).sort({ nome: 1 });
    return actionResult(setores);
  } catch (error) {
    console.error('[getSetoresAction]', error);
    return actionResult(undefined, 'Erro ao buscar setores');
  }
}

export async function criarSetorAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return actionResult(undefined, 'Apenas administradores podem criar setores');
    }

    const nome = formData.get('nome') as string;
    const descricao = formData.get('descricao') as string;

    if (!nome || nome.trim().length === 0) {
      return actionResult(undefined, 'Nome do setor é obrigatório');
    }

    await connectDB();

    const existing = await Setor.findOne({ nome: nome.trim() });
    if (existing) {
      return actionResult(undefined, 'Setor com este nome já existe');
    }

    const setor = await Setor.create({
      nome: nome.trim(),
      descricao: descricao || '',
      ativo: true,
    });

    return actionResult({ setor, message: 'Setor criado com sucesso' });
  } catch (error) {
    console.error('[criarSetorAction]', error);
    return actionResult(undefined, 'Erro ao criar setor');
  }
}

export async function atualizarSetorAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return actionResult(undefined, 'Apenas administradores podem atualizar setores');
    }

    const id = formData.get('id') as string;
    const nome = formData.get('nome') as string;
    const descricao = formData.get('descricao') as string;
    const ativo = formData.get('ativo') === 'true';

    if (!id || !nome) {
      return actionResult(undefined, 'ID e nome são obrigatórios');
    }

    await connectDB();

    const setor = await Setor.findByIdAndUpdate(
      id,
      {
        nome: nome.trim(),
        descricao: descricao || '',
        ativo,
      },
      { new: true }
    );

    if (!setor) {
      return actionResult(undefined, 'Setor não encontrado');
    }

    return actionResult({ setor, message: 'Setor atualizado com sucesso' });
  } catch (error) {
    console.error('[atualizarSetorAction]', error);
    return actionResult(undefined, 'Erro ao atualizar setor');
  }
}

export async function deletarSetorAction(id: string) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return actionResult(undefined, 'Apenas administradores podem deletar setores');
    }

    await connectDB();

    const setor = await Setor.findByIdAndUpdate(
      id,
      { ativo: false },
      { new: true }
    );

    if (!setor) {
      return actionResult(undefined, 'Setor não encontrado');
    }

    return actionResult({ message: 'Setor desativado com sucesso' });
  } catch (error) {
    console.error('[deletarSetorAction]', error);
    return actionResult(undefined, 'Erro ao deletar setor');
  }
}
