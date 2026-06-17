import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Ronda from '@/models/Ronda';
import Checklist from '@/models/Checklist';
import { getSession } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dataInicio = searchParams.get('dataInicio');
    const dataFim = searchParams.get('dataFim');
    const bombeiroId = searchParams.get('bombeiroId') || session.id;

    if (
      session.role === 'BOMBEIRO' &&
      bombeiroId !== session.id
    ) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    await connectDB();

    const filter: Record<string, unknown> = {
      bombeiroId,
      status: 'finalizada',
    };

    if (dataInicio || dataFim) {
      filter.data = {};
      if (dataInicio) {
        (filter.data as Record<string, Date>).$gte = new Date(dataInicio);
      }
      if (dataFim) {
        (filter.data as Record<string, Date>).$lte = new Date(dataFim);
      }
    }

    const [rondas, checklists] = await Promise.all([
      Ronda.find(filter).lean(),
      Checklist.find({
        responsavelId: bombeiroId,
        status: 'finalizado',
        ...(dataInicio || dataFim
          ? {
              data: {
                ...(dataInicio ? { $gte: new Date(dataInicio) } : {}),
                ...(dataFim ? { $lte: new Date(dataFim) } : {}),
              },
            }
          : {}),
      }).lean(),
    ]);

    const ranking: Record<
      string,
      { nome: string; total: number; tempoTotal: number; checklists: number }
    > = {};

    for (const r of rondas) {
      const id = r.bombeiroId.toString();
      if (!ranking[id]) {
        ranking[id] = {
          nome: r.bombeiroNome,
          total: 0,
          tempoTotal: 0,
          checklists: 0,
        };
      }
      ranking[id].total++;
      ranking[id].tempoTotal += r.tempoTotal || 0;
    }

    for (const c of checklists) {
      const id = c.responsavelId.toString();
      if (!ranking[id]) {
        ranking[id] = {
          nome: c.responsavelNome,
          total: 0,
          tempoTotal: 0,
          checklists: 0,
        };
      }
      ranking[id].checklists++;
    }

    const resultado = Object.values(ranking)
      .map((b) => ({
        nome: b.nome,
        totalRondas: b.total,
        tempoMedio: b.total > 0 ? Math.round(b.tempoTotal / b.total) : 0,
        totalChecklists: b.checklists,
      }))
      .sort((a, b) => b.totalRondas - a.totalRondas);

    return NextResponse.json({ ranking: resultado });
  } catch (error) {
    console.error('[API Relatorio Desempenho]', error);
    return NextResponse.json({ error: 'Erro ao gerar relatório' }, { status: 500 });
  }
}
