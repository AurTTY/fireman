'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { criarUsuarioAction, getUsuariosAction } from '@/actions/usuarios';
import { EQUIPES } from '@/lib/constants';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  function carregar() {
    setLoading(true);
    getUsuariosAction({}).then((result) => {
      if (result.success && result.data) {
        setUsuarios(result.data.usuarios);
        setError('');
      } else {
        setError(result.error || 'Acesso negado');
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleCriar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarUsuarioAction(formData);

    if (result.success) {
      toast.success('Usuário criado!');
      setShowForm(false);
      carregar();
    } else {
      toast.error(result.error || 'Erro ao criar usuário');
    }
    setActionLoading(false);
  }

  if (error) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Usuários' }]} />
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Usuários' }]} />

      <div className="mb-6 flex justify-end">
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Novo Usuário
        </Button>
      </div>

      {showForm && (
        <Card title="Novo Usuário" className="mb-6">
          <form onSubmit={handleCriar} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Nome" name="nome" required />
            <Input label="Email" name="email" type="email" required />
            <Input label="Senha" name="senha" type="password" required minLength={6} />
            <Select
              label="Perfil"
              name="role"
              options={[
                { value: 'BOMBEIRO', label: 'Bombeiro' },
                { value: 'SUPERVISOR', label: 'Supervisor' },
                { value: 'ADMIN', label: 'Admin' },
              ]}
            />
            <Select
              label="Equipe"
              name="equipe"
              options={[
                { value: '', label: 'Nenhuma' },
                { value: EQUIPES.LUIZ, label: EQUIPES.LUIZ },
                { value: EQUIPES.ERICA, label: EQUIPES.ERICA },
              ]}
            />
            <div className="flex items-end">
              <Button type="submit" loading={actionLoading}>Salvar</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left">Nome</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Perfil</th>
                  <th className="px-4 py-3 text-left">Equipe</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u._id as string} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3">{u.nome as string}</td>
                    <td className="px-4 py-3">{u.email as string}</td>
                    <td className="px-4 py-3">{u.role as string}</td>
                    <td className="px-4 py-3 text-xs">{(u.equipe as string) || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${u.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
