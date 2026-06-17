import type { ChecklistTipo, Equipe } from '@/types';

export const EQUIPES: Record<string, Equipe> = {
  LUIZ: 'Equipe Luiz Felipe & Eliada',
  ERICA: 'Equipe Erica & Erick França',
};

export const CHECKLIST_TIPOS: ChecklistTipo[] = [
  'extintor',
  'mangueira',
  'alarme',
  'luminaria',
  'bomba',
  'hidrante',
  'sprinkler',
];

/** Tipos de checklist permitidos por equipe */
export const CHECKLIST_TIPOS_POR_EQUIPE: Record<Equipe, ChecklistTipo[]> = {
  'Equipe Luiz Felipe & Eliada': ['extintor', 'bomba', 'hidrante'],
  'Equipe Erica & Erick França': [
    'mangueira',
    'alarme',
    'luminaria',
    'sprinkler',
  ],
};

export const SETORES_RONDA = [
  'Bloco A - Térreo',
  'Bloco A - 1º Andar',
  'Bloco A - 2º Andar',
  'Bloco B - Térreo',
  'Bloco B - Subsolo',
  'Estacionamento',
  'Casa de Bombas',
  'Central de Alarmes',
  'Ambulatório',
  'Área Externa',
];

export const CHECKLIST_ITENS_PADRAO: Record<ChecklistTipo, string[]> = {
  extintor: [
    'Pressão adequada',
    'Lacre intacto',
    'Sinalização visível',
    'Acesso desobstruído',
    'Validade dentro do prazo',
    'Estado físico do cilindro',
  ],
  mangueira: [
    'Conexões firmes',
    'Sem vazamentos',
    'Enrolamento correto',
    'Sinalização visível',
    'Estado da mangueira',
    'Registro de gaveta funcional',
  ],
  alarme: [
    'Central energizada',
    'Detectores funcionais',
    'Sirenes operacionais',
    'Painel sem falhas',
    'Bateria de backup',
    'Teste de acionamento',
  ],
  luminaria: [
    'Iluminação de emergência',
    'Bateria carregada',
    'Sinalização de saída',
    'Fixação adequada',
    'Lâmpadas funcionais',
    'Autoteste realizado',
  ],
  bomba: [
    'Pressão do sistema',
    'Nível de óleo',
    'Vazamentos',
    'Partida automática',
    'Partida manual',
    'Ruído anormal',
  ],
  hidrante: [
    'Tampão e chave',
    'Válvula operacional',
    'Sinalização',
    'Acesso desobstruído',
    'Pressão adequada',
    'Estado geral',
  ],
  sprinkler: [
    'Válvulas abertas',
    'Pressão do sistema',
    'Sprinklers desobstruídos',
    'Alarme de fluxo',
    'Reservatório',
    'Bomba jockey',
  ],
};

export const RONDA_TEMPO_MINIMO = 5;
export const RONDA_TEMPO_MAXIMO = 120;
export const SESSAO_INATIVIDADE_MS = 30 * 60 * 1000;
export const JWT_EXPIRACAO = '24h';
export const PAGINACAO_LIMITE = 20;
export const DASHBOARD_CACHE_TTL = 5 * 60 * 1000;
export const MAX_FOTOS = 5;
export const MAX_FOTO_SIZE = 5 * 1024 * 1024;
export const FOTO_TIPOS = ['image/jpeg', 'image/png', 'image/webp'];

export const TIPOS_OCORRENCIA = [
  'Manutenção Preventiva',
  'Manutenção Corretiva',
  'Inspeção',
  'Teste de Equipamento',
  'Substituição',
  'Calibração',
  'Outro',
];
