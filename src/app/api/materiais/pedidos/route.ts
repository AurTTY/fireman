import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Material from '@/models/Material';
import { getSession } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    if (!hasPermission(session, 'gerenciar_materiais')) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    }

    await connectDB();

    const materiais = await Material.find({
      ativo: true,
      status: 'BAIXO',
    }).lean();

    return NextResponse.json({
      pedidos: materiais.map((m) => ({
        nome: m.nome,
        quantidadeAtual: m.quantidade,
        quantidadeMinima: m.quantidadeMinima,
        quantidadePedido: m.quantidadeMinima * 2 - m.quantidade,
        unidade: m.unidade,
      })),
    });
  } catch (error) {
    console.error('[API Pedidos]', error);
    return NextResponse.json({ error: 'Erro ao gerar pedidos' }, { status: 500 });
  }
}
