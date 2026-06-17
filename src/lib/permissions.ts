import type { SessionUser, UserRole } from '@/types';
import { CHECKLIST_TIPOS_POR_EQUIPE } from './constants';
import type { ChecklistTipo, Equipe } from '@/types';

type Permission =
  | 'ver_todas_rondas'
  | 'finalizar_ronda_outro'
  | 'editar_ronda_finalizada'
  | 'ver_todos_checklists'
  | 'gerenciar_materiais'
  | 'gerenciar_usuarios'
  | 'ver_todos_relatorios'
  | 'confirmar_alertas'
  | 'editar_checklist_finalizado';

const PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    'ver_todas_rondas',
    'finalizar_ronda_outro',
    'ver_todos_checklists',
    'gerenciar_materiais',
    'gerenciar_usuarios',
    'ver_todos_relatorios',
    'confirmar_alertas',
  ],
  SUPERVISOR: [
    'ver_todas_rondas',
    'ver_todos_checklists',
    'gerenciar_materiais',
    'ver_todos_relatorios',
    'confirmar_alertas',
  ],
  BOMBEIRO: [],
};

export function hasPermission(user: SessionUser, permission: Permission): boolean {
  return PERMISSIONS[user.role]?.includes(permission) ?? false;
}

export function canAccessChecklistTipo(user: SessionUser, tipo: ChecklistTipo): boolean {
  if (user.role === 'ADMIN' || user.role === 'SUPERVISOR') return true;
  if (!user.equipe) return false;
  const tipos = CHECKLIST_TIPOS_POR_EQUIPE[user.equipe as Equipe];
  return tipos?.includes(tipo) ?? false;
}

export function canAccessEquipe(user: SessionUser, equipe: Equipe): boolean {
  if (user.role === 'ADMIN' || user.role === 'SUPERVISOR') return true;
  return user.equipe === equipe;
}

export function getEquipeForChecklistTipo(tipo: ChecklistTipo): Equipe | null {
  for (const [equipe, tipos] of Object.entries(CHECKLIST_TIPOS_POR_EQUIPE)) {
    if (tipos.includes(tipo)) return equipe as Equipe;
  }
  return null;
}
