'use server';

import { connectDB } from '@/lib/mongodb';
import Ronda from '@/models/Ronda';
import { getSession } from '@/lib/auth';
import { rondaIniciarSchema, rondaFinalizarSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage, calcularTempoRonda, validateNotFutureDate } from '@/lib/utils';
import { hasPermission } from '@/lib/permissions';
import {
  RONDA_TEMPO_MINIMO,
  RONDA_TEMPO_MAXIMO,
  PAGINACAO_LIMITE,
} from '@/lib/constants';
import { compressImages } from '@/lib/image';
import { invalidateCache } from '@/lib/cache';
import { revalidatePath } from 'next/cache';

export async function iniciarRondaAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    const parsed = rondaIniciarSchema.safeParse({
      setor: formData.get('setor'),
    });
    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();

    const rondaAtiva = await Ronda.findOne({
      bombeiroId: session.id,
      status: 'em_andamento',
    });
    if (rondaAtiva) {
      return actionResult(undefined, 'Você já possui uma ronda em andamento');
    }

    const agora = new Date();
    if (!validateNotFutureDate(agora)) {
      return actionResult(undefined, 'Data não pode ser futura');
    }

    const ronda = await Ronda.create({
      bombeiroId: session.id,
      bombeiroNome: session.nome,
      setor: parsed.data.setor,
      status: 'em_andamento',
      data: agora,
      horaInicio: agora,
      fotos: [],
    });

    invalidateCache('dashboard');
    revalidatePath('/rondas');
    revalidatePath('/dashboard');

    return actionResult({ id: ronda._id.toString() });
  } catch (error) {
    console.error('[iniciarRondaAction]', error);
    return actionResult(undefined, 'Erro ao iniciar ronda');
  }
}

export async function finalizarRondaAction(rondaId: string, formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    const fotosRaw = formData.get('fotos') as string;
    const fotos = fotosRaw ? JSON.parse(fotosRaw) : [];

    const parsed = rondaFinalizarSchema.safeParse({
      observacoes: formData.get('observacoes'),
      fotos,
    });
    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();
    const ronda = await Ronda.findById(rondaId);
    if (!ronda) return actionResult(undefined, 'Ronda não encontrada');

    if (ronda.status === 'finalizada') {
      return actionResult(undefined, 'Ronda já finalizada não pode ser editada');
    }

    const isOwner = ronda.bombeiroId.toString() === session.id;
    const canFinishOther = hasPermission(session, 'finalizar_ronda_outro');

    if (!isOwner && !canFinishOther) {
      return actionResult(undefined, 'Acesso negado');
    }

    const agora = new Date();
    const tempoTotal = calcularTempoRonda(ronda.horaInicio, agora);

    if (tempoTotal < RONDA_TEMPO_MINIMO) {
      return actionResult(
        undefined,
        `Tempo mínimo de ronda é ${RONDA_TEMPO_MINIMO} minutos`
      );
    }

    let fotosComprimidas: string[] = [];
    if (parsed.data.fotos && parsed.data.fotos.length > 0) {
      fotosComprimidas = await compressImages(parsed.data.fotos);
    }

    ronda.status = 'finalizada';
    ronda.horaFim = agora;
    ronda.tempoTotal = tempoTotal;
    ronda.observacoes = parsed.data.observacoes;
    ronda.fotos = fotosComprimidas;
    ronda.alertaTempoExcedido = tempoTotal > RONDA_TEMPO_MAXIMO;

    await ronda.save();

    invalidateCache('dashboard');
    revalidatePath('/rondas');
    revalidatePath('/dashboard');

    return actionResult({
      id: ronda._id.toString(),
      tempoTotal,
      alertaTempoExcedido: ronda.alertaTempoExcedido,
    });
  } catch (error) {
    console.error('[finalizarRondaAction]', error);
    return actionResult(undefined, 'Erro ao finalizar ronda');
  }
}

export async function getRondasAction(params: {
  page?: number;
  status?: string;
  search?: string;
  dataInicio?: string;
  dataFim?: string;
}) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();

    const page = params.page || 1;
    const filter: Record<string, unknown> = {};

    if (!hasPermission(session, 'ver_todas_rondas')) {
      filter.bombeiroId = session.id;
    }

    if (params.status) filter.status = params.status;

    if (params.search) {
      filter.$or = [
        { bombeiroNome: { $regex: params.search, $options: 'i' } },
        { setor: { $regex: params.search, $options: 'i' } },
      ];
    }

    if (params.dataInicio || params.dataFim) {
      filter.data = {};
      if (params.dataInicio) {
        (filter.data as Record<string, Date>).$gte = new Date(params.dataInicio);
      }
      if (params.dataFim) {
        (filter.data as Record<string, Date>).$lte = new Date(params.dataFim);
      }
    }

    const [rondas, total] = await Promise.all([
      Ronda.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * PAGINACAO_LIMITE)
        .limit(PAGINACAO_LIMITE)
        .select('-fotos')
        .lean(),
      Ronda.countDocuments(filter),
    ]);

    return actionResult({
      rondas: rondas.map((r) => ({
        ...r,
        _id: r._id.toString(),
        bombeiroId: r.bombeiroId.toString(),
      })),
      total,
      pages: Math.ceil(total / PAGINACAO_LIMITE),
      page,
    });
  } catch (error) {
    console.error('[getRondasAction]', error);
    return actionResult(undefined, 'Erro ao buscar rondas');
  }
}

export async function getRondaAtivaAction() {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();
    const ronda = await Ronda.findOne({
      bombeiroId: session.id,
      status: 'em_andamento',
    }).lean();

    if (!ronda) return actionResult(null);

    return actionResult({
      ...ronda,
      _id: ronda._id.toString(),
      bombeiroId: ronda.bombeiroId.toString(),
    });
  } catch (error) {
    console.error('[getRondaAtivaAction]', error);
    return actionResult(undefined, 'Erro ao buscar ronda ativa');
  }
}

export async function getRondaByIdAction(id: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();
    const ronda = await Ronda.findById(id).lean();
    if (!ronda) return actionResult(undefined, 'Ronda não encontrada');

    if (
      !hasPermission(session, 'ver_todas_rondas') &&
      ronda.bombeiroId.toString() !== session.id
    ) {
      return actionResult(undefined, 'Acesso negado');
    }

    return actionResult({
      ...ronda,
      _id: ronda._id.toString(),
      bombeiroId: ronda.bombeiroId.toString(),
    });
  } catch (error) {
    console.error('[getRondaByIdAction]', error);
    return actionResult(undefined, 'Erro ao buscar ronda');
  }
}
