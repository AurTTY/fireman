import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const action = req.nextUrl.searchParams.get('action');

    if (action === 'list') {
      await connectDB();
      const alertas = await Alerta.find({ ativo: true }).sort({ createdAt: -1 });
      return NextResponse.json(alertas);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('[GET /api/alertas]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const action = req.nextUrl.searchParams.get('action');
    const body = await req.json();

    await connectDB();

    if (action === 'create') {
      const { titulo, descricao, tipo, nivel } = body;

      if (!titulo || !descricao || !tipo || !nivel) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        );
      }

      const alerta = await Alerta.create({
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        tipo,
        nivel,
        ativo: true,
        confirmado: false,
      });

      return NextResponse.json(alerta);
    }

    if (action === 'update') {
      const { id, titulo, descricao, nivel } = body;

      if (!id || !titulo || !descricao || !nivel) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        );
      }

      const alerta = await Alerta.findByIdAndUpdate(
        id,
        {
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          nivel,
        },
        { new: true }
      );

      if (!alerta) {
        return NextResponse.json(
          { error: 'Alerta not found' },
          { status: 404 }
        );
      }

      return NextResponse.json(alerta);
    }

    if (action === 'delete') {
      const { id } = body;

      if (!id) {
        return NextResponse.json(
          { error: 'Missing id' },
          { status: 400 }
        );
      }

      const alerta = await Alerta.findByIdAndUpdate(
        id,
        { ativo: false },
        { new: true }
      );

      if (!alerta) {
        return NextResponse.json(
          { error: 'Alerta not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ message: 'Success' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('[POST /api/alertas]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
