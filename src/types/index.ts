export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'BOMBEIRO';

export type Equipe =
  | 'Equipe Luiz Felipe & Eliada'
  | 'Equipe Erica & Erick França';

export type RondaStatus = 'em_andamento' | 'finalizada';

export type ChecklistTipo =
  | 'extintor'
  | 'mangueira'
  | 'alarme'
  | 'luminaria'
  | 'bomba'
  | 'hidrante'
  | 'sprinkler';

export type ItemStatus = 'OK' | 'ATENCAO' | 'PROBLEMA';

export type MaterialStatus = 'OK' | 'BAIXO' | 'VENCIDO';

export type AlertaNivel = 'AMARELO' | 'VERMELHO' | 'CRITICO' | 'REPOSICAO';

export interface SessionUser {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  equipe?: Equipe;
}

export interface JwtPayload extends SessionUser {
  lastActivity: number;
  jti: string;
  exp?: number;
}
