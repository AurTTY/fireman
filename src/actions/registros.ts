'use server';

import { connectDB } from '@/lib/mongodb';
import RegistroTecnico from '@/models/RegistroTecnico';
import { getSession } from '@/lib/auth';
import { registroTecnicoSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage } from '@/lib/utils';
import { compressImages } from '@/lib/image';
import { PAGINACAO_LIMITE } from '@/lib/constants';
import { revalidatePath } from 'next/cache';

const EDICAO_LIMITE_MS = 24 * 60 * 60 * 1000;

export async function criarRegistroTecnicoAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    const fotosRaw = formData.get('fotos') as string;
    const fotos = JSON.parse(fotosRaw || '[]');

    const parsed = registroTecnicoSchema.safeParse({
      tipoOcorrencia: formData.get('tipoOcorrencia'),
      descricao: formData.get('descricao'),
      equipamento: formData.get('equipamento'),
      fotos,
    });

    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    const fotosComprimidas = await compressImages(parsed.data.fotos);

    await connectDB();

    const registro = await RegistroTecnico.create({
      ...parsed.data,
      fotos: fotosComprimidas,
      responsavelId: session.id,
      responsavelNome: session.nome,
      data: new Date(),
    });

    revalidatePath('/registros');
    return actionResult({ id: registro._id.toString() });
  } catch (error) {
    console.error('[criarRegistroTecnicoAction]', error);
    return actionResult(undefined, 'Erro ao criar registro técnico');
  }
}

export async function getRegistrosAction(params: {
  page?: number;
  equipamento?: string;
  search?: string;
}) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();

    const page = params.page || 1;
    const filter: Record<string, unknown> = {};

    if (params.equipamento) filter.equipamento = params.equipamento;
    if (params.search) {
      filter.$or = [
        { equipamento: { $regex: params.search, $options: 'i' } },
        { descricao: { $regex: params.search, $options: 'i' } },
        { responsavelNome: { $regex: params.search, $options: 'i' } },
      ];
    }

    const [registros, total] = await Promise.all([
      RegistroTecnico.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * PAGINACAO_LIMITE)
        .limit(PAGINACAO_LIMITE)
        .select('-fotos')
        .lean(),
      RegistroTecnico.countDocuments(filter),
    ]);

    return actionResult({
      registros: registros.map((r) => ({
        ...r,
        _id: r._id.toString(),
        responsavelId: r.responsavelId.toString(),
        editavel: Date.now() - new Date(r.createdAt).getTime() < EDICAO_LIMITE_MS,
      })),
      total,
      pages: Math.ceil(total / PAGINACAO_LIMITE),
      page,
    });
  } catch (error) {
    console.error('[getRegistrosAction]', error);
    return actionResult(undefined, 'Erro ao buscar registros');
  }
}

export async function getRegistrosPorEquipamentoAction(equipamento: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();
    const registros = await RegistroTecnico.find({ equipamento })
      .sort({ data: -1 })
      .select('-fotos')
      .lean();

    return actionResult(
      registros.map((r) => ({
        ...r,
        _id: r._id.toString(),
        responsavelId: r.responsavelId.toString(),
      }))
    );
  } catch (error) {
    console.error('[getRegistrosPorEquipamentoAction]', error);
    return actionResult(undefined, 'Erro ao buscar histórico');
  }
}

export async function getRegistroByIdAction(id: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');

    await connectDB();
    const registro = await RegistroTecnico.findById(id).lean();
    if (!registro) return actionResult(undefined, 'Registro não encontrado');

    return actionResult({
      ...registro,
      _id: registro._id.toString(),
      responsavelId: registro.responsavelId.toString(),
      editavel: Date.now() - new Date(registro.createdAt).getTime() < EDICAO_LIMITE_MS,
    });
  } catch (error) {
    console.error('[getRegistroByIdAction]', error);
    return actionResult(undefined, 'Erro ao buscar registro');
  }
}
