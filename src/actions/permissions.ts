'use server';

import { getSession } from '@/lib/auth';
import { actionResult } from '@/lib/utils';

export async function checkIsAdminAction() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return actionResult(undefined, 'Apenas administradores podem acessar');
    }
    return actionResult({ isAdmin: true });
  } catch (error) {
    console.error('[checkIsAdminAction]', error);
    return actionResult(undefined, 'Erro ao verificar permissões');
  }
}
