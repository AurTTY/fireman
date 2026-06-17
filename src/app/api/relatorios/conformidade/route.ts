import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Checklist from '@/models/Checklist';
import { getSession } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    if (!hasPermission(session, 'ver_todos_relatorios')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    await connectDB();

    const conformidade = await Checklist.aggregate([
      { $match: { status: 'finalizado' } },
      { $unwind: '$itens' },
      {
        $group: {
          _id: '$tipo',
          total: { $sum: 1 },
          ok: {
            $sum: { $cond: [{ $eq: ['$itens.status', 'OK'] }, 1, 0] },
          },
          atencao: {
            $sum: { $cond: [{ $eq: ['$itens.status', 'ATENCAO'] }, 1, 0] },
          },
          problema: {
            $sum: { $cond: [{ $eq: ['$itens.status', 'PROBLEMA'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return NextResponse.json({
      conformidade: conformidade.map((c) => ({
        tipo: c._id,
        total: c.total,
        ok: c.ok,
        atencao: c.atencao,
        problema: c.problema,
        percentualOk: c.total > 0 ? Math.round((c.ok / c.total) * 100) : 0,
      })),
    });
  } catch (error) {
    console.error('[API Conformidade]', error);
    return NextResponse.json({ error: 'Erro ao gerar relatório' }, { status: 500 });
  }
}
