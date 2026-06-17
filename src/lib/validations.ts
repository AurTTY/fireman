import { z } from 'zod';
import { validateCPF } from './utils';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(1, 'Senha é obrigatória'),
});

export const registerSchema = z
  .object({
    nome: z.string().min(2, 'Nome é obrigatório'),
    email: z.string().email('Email inválido'),
    senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
    confirmarSenha: z.string(),
    cpf: z
      .string()
      .optional()
      .refine((val) => !val || validateCPF(val), 'CPF inválido'),
    equipe: z.enum([
      'Equipe Luiz Felipe & Eliada',
      'Equipe Erica & Erick França',
    ]).optional(),
  })
  .refine((data) => data.senha === data.confirmarSenha, {
    message: 'Senhas não conferem',
    path: ['confirmarSenha'],
  });

export const rondaIniciarSchema = z.object({
  setor: z.string().min(1, 'Setor/área é obrigatório'),
});

export const rondaFinalizarSchema = z.object({
  observacoes: z.string().min(1, 'Observações são obrigatórias'),
  fotos: z.array(z.string()).max(5).optional(),
});

export const checklistItemSchema = z.object({
  descricao: z.string(),
  status: z.enum(['OK', 'ATENCAO', 'PROBLEMA']),
  observacao: z.string().optional(),
  foto: z.string().optional(),
});

export const checklistSchema = z.object({
  tipo: z.enum([
    'extintor',
    'mangueira',
    'alarme',
    'luminaria',
    'bomba',
    'hidrante',
    'sprinkler',
  ]),
  itens: z.array(checklistItemSchema).min(1),
});

export const materialSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  quantidade: z.number().positive('Quantidade deve ser maior que 0'),
  quantidadeMinima: z.number().positive('Quantidade mínima deve ser maior que 0'),
  validade: z.coerce.date().refine((d) => d > new Date(), {
    message: 'Validade deve ser maior que a data atual',
  }),
  unidade: z.string().optional(),
});

export const movimentacaoSchema = z.object({
  materialId: z.string(),
  tipo: z.enum(['entrada', 'saida']),
  quantidade: z.number().positive('Quantidade deve ser maior que 0'),
  observacao: z.string().optional(),
});

export const registroTecnicoSchema = z.object({
  tipoOcorrencia: z.string().min(1, 'Tipo de ocorrência é obrigatório'),
  descricao: z
    .string()
    .min(50, 'Descrição técnica deve ter no mínimo 50 caracteres'),
  equipamento: z.string().min(1, 'Equipamento é obrigatório'),
  fotos: z.array(z.string()).min(1, 'Foto é obrigatória').max(5),
});

export const usuarioSchema = z.object({
  nome: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  role: z.enum(['ADMIN', 'SUPERVISOR', 'BOMBEIRO']),
  equipe: z
    .enum(['Equipe Luiz Felipe & Eliada', 'Equipe Erica & Erick França'])
    .optional(),
  cpf: z
    .string()
    .optional()
    .refine((val) => !val || validateCPF(val), 'CPF inválido'),
  ativo: z.boolean().optional(),
});
