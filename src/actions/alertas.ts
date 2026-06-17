'use server';

import { connectDB } from '@/lib/mongodb';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';
import { actionResult } from '@/lib/utils';
import { hasPermission } from '@/lib/permissions';
import { revalidatePath } from 'next/cache';

export async function getAlertasAction(apenasAtivos = true) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (apenasAtivos) filter.ativo = true;

    const alertas = await Alerta.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return actionResult(
      alertas.map((a) => ({
        ...a,
        _id: a._id.toString(),
        referenciaId: a.referenciaId?.toString(),
      }))
    );
  } catch (error) {
    console.error('[getAlertasAction]', error);
    return actionResult(undefined, 'Erro ao buscar alertas');
  }
}

export async function confirmarAlertaAction(id: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'confirmar_alertas')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();
    const alerta = await Alerta.findById(id);
    if (!alerta) return actionResult(undefined, 'Alerta não encontrado');

    alerta.confirmado = true;
    alerta.confirmadoPor = session.id as unknown as typeof alerta.confirmadoPor;
    alerta.confirmadoEm = new Date();
    alerta.ativo = false;

    await alerta.save();
    revalidatePath('/dashboard');
    revalidatePath('/alertas');

    return actionResult({ id });
  } catch (error) {
    console.error('[confirmarAlertaAction]', error);
    return actionResult(undefined, 'Erro ao confirmar alerta');
  }
}
