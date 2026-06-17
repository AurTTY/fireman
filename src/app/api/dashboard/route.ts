import { NextRequest, NextResponse } from 'next/server';
import {
  startOfDay,
  endOfDay,
  subDays,
  format,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import { connectDB, isMongoConnected } from '@/lib/mongodb';
import Ronda from '@/models/Ronda';
import Checklist from '@/models/Checklist';
import Material from '@/models/Material';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';
import { getCache, setCache } from '@/lib/cache';
import { DASHBOARD_CACHE_TTL } from '@/lib/constants';
import { differenceInDays } from 'date-fns';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const cached = getCache<Record<string, unknown>>('dashboard:data');
    if (cached) {
      return NextResponse.json(cached);
    }

    if (!isMongoConnected()) {
      await connectDB();
    } else {
      await connectDB();
    }

    const hoje = new Date();
    const inicioHoje = startOfDay(hoje);
    const fimHoje = endOfDay(hoje);
    const seteDiasAtras = subDays(hoje, 7);

    const [
      rondasHoje,
      rondasEmAndamento,
      rondasUltimos7Dias,
      checklistsPendentes,
      alertasAtivos,
      checklistsProblemaHoje,
      ultimasRondas,
      alertasUrgentes,
      rondasPorDia,
      checklistsPorTipo,
    ] = await Promise.all([
      Ronda.countDocuments({
        data: { $gte: inicioHoje, $lte: fimHoje },
        status: 'finalizada',
      }),
      Ronda.countDocuments({ status: 'em_andamento' }),
      Ronda.find({
        status: 'finalizada',
        data: { $gte: seteDiasAtras },
      })
        .select('tempoTotal data bombeiroNome')
        .lean(),
      Checklist.countDocuments({ status: 'em_andamento' }),
      Alerta.countDocuments({ ativo: true }),
      Checklist.countDocuments({
        data: { $gte: inicioHoje, $lte: fimHoje },
        'itens.status': 'PROBLEMA',
      }),
      Ronda.find({ status: 'finalizada' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('bombeiroNome setor tempoTotal data status')
        .lean(),
      Alerta.find({
        ativo: true,
        nivel: { $in: ['VERMELHO', 'CRITICO'] },
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Ronda.aggregate([
        {
          $match: {
            status: 'finalizada',
            data: { $gte: startOfWeek(hoje), $lte: endOfWeek(hoje) },
          },
        },
        {
          $group: {
            _id: { $dayOfWeek: '$data' },
            total: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Checklist.aggregate([
        { $match: { status: 'finalizado' } },
        { $group: { _id: '$tipo', total: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    const tempoMedio =
      rondasUltimos7Dias.length > 0
        ? Math.round(
            rondasUltimos7Dias.reduce((acc, r) => acc + (r.tempoTotal || 0), 0) /
              rondasUltimos7Dias.length
          )
        : 0;

    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const rondasPorDiaSemana = diasSemana.map((dia, i) => {
      const found = rondasPorDia.find((r) => r._id === i + 1);
      return { dia, total: found?.total || 0 };
    });

    const data = {
      cards: {
        rondasHoje,
        rondasEmAndamento,
        tempoMedio,
        checklistsPendentes,
        alertasAtivos,
        checklistsProblemaHoje,
      },
      ultimasRondas: ultimasRondas.map((r) => ({
        ...r,
        _id: r._id.toString(),
      })),
      alertasUrgentes: alertasUrgentes.map((a) => ({
        ...a,
        _id: a._id.toString(),
      })),
      rondasPorDiaSemana,
      checklistsPorTipo: checklistsPorTipo.map((c) => ({
        tipo: c._id,
        total: c.total,
      })),
    };

    setCache('dashboard:data', data, DASHBOARD_CACHE_TTL);
    return NextResponse.json(data);
  } catch (error) {
    console.error('[API Dashboard]', error);
    return NextResponse.json(
      {
        error: 'Erro de conexão com o banco de dados',
        fallback: true,
        cards: {
          rondasHoje: 0,
          rondasEmAndamento: 0,
          tempoMedio: 0,
          checklistsPendentes: 0,
          alertasAtivos: 0,
          checklistsProblemaHoje: 0,
        },
        ultimasRondas: [],
        alertasUrgentes: [],
        rondasPorDiaSemana: [],
        checklistsPorTipo: [],
      },
      { status: 503 }
    );
  }
}
