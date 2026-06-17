'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Flame } from 'lucide-react';
import { registerAction } from '@/actions/auth';
import { checkIsAdminAction } from '@/actions/permissions';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { toast } from 'sonner';
import { EQUIPES } from '@/lib/constants';

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const result = await checkIsAdminAction();
        if (!result.success) {
          setIsAdmin(false);
          return;
        }
        setIsAdmin(true);
      } catch (error) {
        setIsAdmin(false);
      }
    }
    checkAdmin();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerAction(formData);

    if (result.success) {
      toast.success('Usuário cadastrado com sucesso!');
      (e.currentTarget as HTMLFormElement).reset();
    } else {
      toast.error(result.error || 'Erro ao cadastrar');
    }

    setLoading(false);
  }

  // Loading state
  if (isAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  // Not admin - deny access
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4 dark:from-gray-900 dark:to-gray-800">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600">
              <Flame className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Acesso Negado
            </h1>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-900 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Apenas administradores podem cadastrar novos usuários.
            </p>
            <Button onClick={() => router.push('/login')} className="w-full">
              Voltar ao Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Admin - show form
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4 py-8 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600">
            <Flame className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Novo Usuário
          </h1>
          <p className="text-gray-500">Cadastrar novo membro</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nome completo" name="nome" required />
            <Input label="Email" name="email" type="email" required />
            <Input label="CPF (opcional)" name="cpf" placeholder="000.000.000-00" />
            <Select
              label="Equipe"
              name="equipe"
              options={[
                { value: '', label: 'Selecione...' },
                { value: EQUIPES.LUIZ, label: EQUIPES.LUIZ },
                { value: EQUIPES.ERICA, label: EQUIPES.ERICA },
              ]}
            />
            <Input label="Senha" name="senha" type="password" required minLength={6} />
            <Input
              label="Confirmar senha"
              name="confirmarSenha"
              type="password"
              required
            />

            <Button type="submit" loading={loading} className="w-full">
              Cadastrar
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
