import { NextRequest, NextResponse } from 'next/server';
import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  subWeeks,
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

    if (!hasPermission(session, 'ver_todos_relatorios')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const semanaParam = searchParams.get('semana');
    const refDate = semanaParam ? new Date(semanaParam) : new Date();

    await connectDB();

    const inicio = startOfWeek(refDate, { weekStartsOn: 1 });
    const fim = endOfWeek(refDate, { weekStartsOn: 1 });

    const [rondas, checklists, materiais, checklistsPendentes] =
      await Promise.all([
        Ronda.find({
          status: 'finalizada',
          data: { $gte: inicio, $lte: fim },
        }).lean(),
        Checklist.find({
          status: 'finalizado',
          data: { $gte: inicio, $lte: fim },
        }).lean(),
        Material.find({ ativo: true }).lean(),
        Checklist.countDocuments({ status: 'em_andamento' }),
      ]);

    const dias = eachDayOfInterval({ start: inicio, end: fim });
    const evolucaoDiaria = dias.map((dia) => {
      const diaInicio = new Date(dia);
      diaInicio.setHours(0, 0, 0, 0);
      const diaFim = new Date(dia);
      diaFim.setHours(23, 59, 59, 999);

      const total = rondas.filter(
        (r) => new Date(r.data) >= diaInicio && new Date(r.data) <= diaFim
      ).length;

      return {
        data: format(dia, 'dd/MM'),
        total,
      };
    });

    const desempenhoBombeiro: Record<
      string,
      { nome: string; total: number; tempoTotal: number }
    > = {};

    for (const r of rondas) {
      const id = r.bombeiroId.toString();
      if (!desempenhoBombeiro[id]) {
        desempenhoBombeiro[id] = {
          nome: r.bombeiroNome,
          total: 0,
          tempoTotal: 0,
        };
      }
      desempenhoBombeiro[id].total++;
      desempenhoBombeiro[id].tempoTotal += r.tempoTotal || 0;
    }

    const desempenho = Object.values(desempenhoBombeiro).map((b) => ({
      nome: b.nome,
      totalRondas: b.total,
      tempoMedio: b.total > 0 ? Math.round(b.tempoTotal / b.total) : 0,
    }));

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const materiaisVencidos = materiais.filter(
      (m) => differenceInDays(new Date(m.validade), hoje) <= 0
    );

    const atividadesPorEquipe: Record<string, number> = {};
    for (const c of checklists) {
      atividadesPorEquipe[c.equipe] = (atividadesPorEquipe[c.equipe] || 0) + 1;
    }

    return NextResponse.json({
      periodo: `${format(inicio, 'dd/MM/yyyy')} - ${format(fim, 'dd/MM/yyyy')}`,
      evolucaoDiaria,
      desempenho,
      totalRondas: rondas.length,
      materiaisVencidos: materiaisVencidos.map((m) => ({
        nome: m.nome,
        validade: format(new Date(m.validade), 'dd/MM/yyyy'),
      })),
      checklistsPendentes,
      atividadesPorEquipe,
    });
  } catch (error) {
    console.error('[API Relatorio Semanal]', error);
    return NextResponse.json({ error: 'Erro ao gerar relatório' }, { status: 500 });
  }
}
