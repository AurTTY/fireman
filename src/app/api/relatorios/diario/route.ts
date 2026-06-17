import { NextRequest, NextResponse } from 'next/server';
import {
  startOfDay,
  endOfDay,
  subDays,
  startOfWeek,
  endOfWeek,
  format,
} from 'date-fns';
import { connectDB } from '@/lib/mongodb';
import Ronda from '@/models/Ronda';
import Checklist from '@/models/Checklist';
import Material from '@/models/Material';
import { getSession } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { differenceInDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dataParam = searchParams.get('data');
    const data = dataParam ? new Date(dataParam) : new Date();

    await connectDB();

    const inicio = startOfDay(data);
    const fim = endOfDay(data);

    const filterRonda: Record<string, unknown> = {
      data: { $gte: inicio, $lte: fim },
      status: 'finalizada',
    };

    if (!hasPermission(session, 'ver_todos_relatorios')) {
      filterRonda.bombeiroId = session.id;
    }

    const [rondas, checklists, materiais] = await Promise.all([
      Ronda.find(filterRonda).lean(),
      Checklist.find({
        data: { $gte: inicio, $lte: fim },
        status: 'finalizado',
      }).lean(),
      Material.find({ ativo: true }).lean(),
    ]);

    const tempoMedio =
      rondas.length > 0
        ? Math.round(
            rondas.reduce((acc, r) => acc + (r.tempoTotal || 0), 0) / rondas.length
          )
        : 0;

    const bombeiroRanking: Record<string, { nome: string; total: number }> = {};
    for (const r of rondas) {
      const id = r.bombeiroId.toString();
      if (!bombeiroRanking[id]) {
        bombeiroRanking[id] = { nome: r.bombeiroNome, total: 0 };
      }
      bombeiroRanking[id].total++;
    }

    const ranking = Object.values(bombeiroRanking)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const checklistsPorEquipe: Record<string, number> = {};
    for (const c of checklists) {
      checklistsPorEquipe[c.equipe] = (checklistsPorEquipe[c.equipe] || 0) + 1;
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const materiaisVencendo = materiais.filter((m) => {
      const dias = differenceInDays(new Date(m.validade), hoje);
      return dias <= 7 && dias > 0;
    });

    const pendencias = await Checklist.countDocuments({ status: 'em_andamento' });

    return NextResponse.json({
      data: format(data, 'dd/MM/yyyy'),
      totalRondas: rondas.length,
      tempoMedio,
      ranking,
      checklistsPorEquipe,
      totalChecklists: checklists.length,
      materiaisVencendo: materiaisVencendo.map((m) => ({
        nome: m.nome,
        validade: format(new Date(m.validade), 'dd/MM/yyyy'),
        diasRestantes: differenceInDays(new Date(m.validade), hoje),
      })),
      pendencias,
    });
  } catch (error) {
    console.error('[API Relatorio Diario]', error);
    return NextResponse.json({ error: 'Erro ao gerar relatório' }, { status: 500 });
  }
}
