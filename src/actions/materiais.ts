'use server';

import { connectDB } from '@/lib/mongodb';
import Material from '@/models/Material';
import MovimentacaoMaterial from '@/models/MovimentacaoMaterial';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';
import { materialSchema, movimentacaoSchema } from '@/lib/validations';
import { actionResult, getZodErrorMessage, calcularStatusMaterial } from '@/lib/utils';
import { hasPermission } from '@/lib/permissions';
import { PAGINACAO_LIMITE } from '@/lib/constants';
import { invalidateCache } from '@/lib/cache';
import { revalidatePath } from 'next/cache';

async function atualizarAlertasMaterial(
  materialId: string,
  nome: string,
  status: string,
  alerta?: string
) {
  await Alerta.updateMany(
    { referenciaId: materialId, tipo: 'material', ativo: true },
    { ativo: false }
  );

  if (alerta) {
    const nivelMap: Record<string, 'AMARELO' | 'VERMELHO' | 'CRITICO' | 'REPOSICAO'> = {
      AMARELO: 'AMARELO',
      VERMELHO: 'VERMELHO',
      CRITICO: 'CRITICO',
      REPOSICAO: 'REPOSICAO',
    };

    await Alerta.create({
      tipo: 'material',
      nivel: nivelMap[alerta],
      titulo: `Material: ${nome}`,
      descricao:
        alerta === 'REPOSICAO'
          ? `Estoque baixo - ${nome} precisa de reposição`
          : alerta === 'CRITICO'
            ? `${nome} está vencido - uso bloqueado`
            : `${nome} vence em breve`,
      referenciaId: materialId,
      ativo: true,
    });
  }
}

export async function criarMaterialAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    const parsed = materialSchema.safeParse({
      nome: formData.get('nome'),
      quantidade: Number(formData.get('quantidade')),
      quantidadeMinima: Number(formData.get('quantidadeMinima')),
      validade: formData.get('validade'),
      unidade: formData.get('unidade') || 'un',
    });

    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();

    const { status, alerta } = calcularStatusMaterial(
      parsed.data.quantidade,
      parsed.data.quantidadeMinima,
      parsed.data.validade
    );

    const material = await Material.create({
      ...parsed.data,
      status,
      ativo: true,
    });

    await atualizarAlertasMaterial(
      material._id.toString(),
      material.nome,
      status,
      alerta
    );

    invalidateCache('dashboard');
    revalidatePath('/materiais');

    return actionResult({ id: material._id.toString() });
  } catch (error) {
    console.error('[criarMaterialAction]', error);
    return actionResult(undefined, 'Erro ao criar material');
  }
}

export async function atualizarMaterialAction(id: string, formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();
    const material = await Material.findById(id);
    if (!material) return actionResult(undefined, 'Material não encontrado');

    const quantidade = Number(formData.get('quantidade')) || material.quantidade;
    const quantidadeMinima =
      Number(formData.get('quantidadeMinima')) || material.quantidadeMinima;
    const validade = formData.get('validade')
      ? new Date(formData.get('validade') as string)
      : material.validade;

    const { status, alerta } = calcularStatusMaterial(
      quantidade,
      quantidadeMinima,
      validade
    );

    material.quantidade = quantidade;
    material.quantidadeMinima = quantidadeMinima;
    material.validade = validade;
    material.status = status;
    if (formData.get('nome')) material.nome = formData.get('nome') as string;

    await material.save();
    await atualizarAlertasMaterial(material._id.toString(), material.nome, status, alerta);

    invalidateCache('dashboard');
    revalidatePath('/materiais');

    return actionResult({ id: material._id.toString() });
  } catch (error) {
    console.error('[atualizarMaterialAction]', error);
    return actionResult(undefined, 'Erro ao atualizar material');
  }
}

export async function inativarMaterialAction(id: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();
    const material = await Material.findById(id);
    if (!material) return actionResult(undefined, 'Material não encontrado');

    if (material.quantidade > 0) {
      return actionResult(
        undefined,
        'Não é possível excluir material com estoque. Inative o material.'
      );
    }

    material.ativo = false;
    await material.save();

    revalidatePath('/materiais');
    return actionResult({ id });
  } catch (error) {
    console.error('[inativarMaterialAction]', error);
    return actionResult(undefined, 'Erro ao inativar material');
  }
}

export async function registrarMovimentacaoAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    const parsed = movimentacaoSchema.safeParse({
      materialId: formData.get('materialId'),
      tipo: formData.get('tipo'),
      quantidade: Number(formData.get('quantidade')),
      observacao: formData.get('observacao') || undefined,
    });

    if (!parsed.success) {
      return actionResult(undefined, getZodErrorMessage(parsed.error));
    }

    await connectDB();
    const material = await Material.findById(parsed.data.materialId);
    if (!material || !material.ativo) {
      return actionResult(undefined, 'Material não encontrado');
    }

    if (material.status === 'VENCIDO' && parsed.data.tipo === 'saida') {
      return actionResult(undefined, 'Material vencido - uso bloqueado');
    }

    const quantidadeAnterior = material.quantidade;
    let quantidadeNova: number;

    if (parsed.data.tipo === 'entrada') {
      quantidadeNova = quantidadeAnterior + parsed.data.quantidade;
    } else {
      if (quantidadeAnterior < parsed.data.quantidade) {
        return actionResult(undefined, 'Quantidade insuficiente em estoque');
      }
      quantidadeNova = quantidadeAnterior - parsed.data.quantidade;
    }

    const { status, alerta } = calcularStatusMaterial(
      quantidadeNova,
      material.quantidadeMinima,
      material.validade
    );

    material.quantidade = quantidadeNova;
    material.status = status;
    await material.save();

    await MovimentacaoMaterial.create({
      materialId: material._id,
      materialNome: material.nome,
      tipo: parsed.data.tipo,
      quantidade: parsed.data.quantidade,
      quantidadeAnterior,
      quantidadeNova,
      responsavelId: session.id,
      responsavelNome: session.nome,
      observacao: parsed.data.observacao,
      data: new Date(),
    });

    await atualizarAlertasMaterial(
      material._id.toString(),
      material.nome,
      status,
      alerta
    );

    invalidateCache('dashboard');
    revalidatePath('/materiais');

    return actionResult({ quantidadeNova, status });
  } catch (error) {
    console.error('[registrarMovimentacaoAction]', error);
    return actionResult(undefined, 'Erro ao registrar movimentação');
  }
}

export async function getMateriaisAction(params: {
  page?: number;
  status?: string;
  search?: string;
}) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();

    const page = params.page || 1;
    const filter: Record<string, unknown> = { ativo: true };

    if (params.status) filter.status = params.status;
    if (params.search) {
      filter.nome = { $regex: params.search, $options: 'i' };
    }

    const [materiais, total] = await Promise.all([
      Material.find(filter)
        .sort({ nome: 1 })
        .skip((page - 1) * PAGINACAO_LIMITE)
        .limit(PAGINACAO_LIMITE)
        .lean(),
      Material.countDocuments(filter),
    ]);

    return actionResult({
      materiais: materiais.map((m) => ({
        ...m,
        _id: m._id.toString(),
      })),
      total,
      pages: Math.ceil(total / PAGINACAO_LIMITE),
      page,
    });
  } catch (error) {
    console.error('[getMateriaisAction]', error);
    return actionResult(undefined, 'Erro ao buscar materiais');
  }
}

export async function getMovimentacoesAction(materialId: string) {
  try {
    const session = await getSession();
    if (!session) return actionResult(undefined, 'Não autenticado');
    if (!hasPermission(session, 'gerenciar_materiais')) {
      return actionResult(undefined, 'Acesso negado');
    }

    await connectDB();
    const movimentacoes = await MovimentacaoMaterial.find({ materialId })
      .sort({ data: -1 })
      .limit(50)
      .lean();

    return actionResult(
      movimentacoes.map((m) => ({
        ...m,
        _id: m._id.toString(),
        materialId: m.materialId.toString(),
        responsavelId: m.responsavelId.toString(),
      }))
    );
  } catch (error) {
    console.error('[getMovimentacoesAction]', error);
    return actionResult(undefined, 'Erro ao buscar movimentações');
  }
}

export async function verificarStatusMateriaisAction() {
  try {
    await connectDB();
    const materiais = await Material.find({ ativo: true });

    for (const material of materiais) {
      const { status, alerta } = calcularStatusMaterial(
        material.quantidade,
        material.quantidadeMinima,
        material.validade
      );
      if (material.status !== status) {
        material.status = status;
        await material.save();
      }
      await atualizarAlertasMaterial(
        material._id.toString(),
        material.nome,
        status,
        alerta
      );
    }

    return actionResult({ atualizados: materiais.length });
  } catch (error) {
    console.error('[verificarStatusMateriaisAction]', error);
    return actionResult(undefined, 'Erro ao verificar materiais');
  }
}
