'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import {
  getMateriaisAction,
  criarMaterialAction,
  registrarMovimentacaoAction,
  inativarMaterialAction,
} from '@/actions/materiais';
import { formatDateBR } from '@/lib/utils';

interface Material {
  _id: string;
  nome: string;
  quantidade: number;
  quantidadeMinima: number;
  validade: string;
  status: string;
  unidade: string;
}

const statusColors: Record<string, string> = {
  OK: 'bg-green-100 text-green-700',
  BAIXO: 'bg-yellow-100 text-yellow-700',
  VENCIDO: 'bg-red-100 text-red-700',
};

export default function MateriaisPage() {
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMov, setShowMov] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  function carregar() {
    setLoading(true);
    getMateriaisAction({ search: search || undefined, status: statusFilter || undefined })
      .then((result) => {
        if (result.success && result.data) {
          setMateriais(result.data.materiais as unknown as Material[]);
        } else if (result.error) {
          toast.error(result.error);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    carregar();
  }, [search, statusFilter]);

  async function handleCriar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarMaterialAction(formData);

    if (result.success) {
      toast.success('Material cadastrado!');
      setShowForm(false);
      carregar();
    } else {
      toast.error(result.error || 'Erro ao cadastrar');
    }
    setActionLoading(false);
  }

  async function handleMovimentacao(e: React.FormEvent<HTMLFormElement>, materialId: string) {
    e.preventDefault();
    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set('materialId', materialId);
    const result = await registrarMovimentacaoAction(formData);

    if (result.success) {
      toast.success('Movimentação registrada!');
      setShowMov(null);
      carregar();
    } else {
      toast.error(result.error || 'Erro na movimentação');
    }
    setActionLoading(false);
  }

  async function handleInativar(id: string) {
    if (!confirm('Deseja inativar este material?')) return;
    const result = await inativarMaterialAction(id);
    if (result.success) {
      toast.success('Material inativado');
      carregar();
    } else {
      toast.error(result.error || 'Erro ao inativar');
    }
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Materiais' }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-3">
          <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <Select
            options={[
              { value: '', label: 'Todos' },
              { value: 'OK', label: 'OK' },
              { value: 'BAIXO', label: 'Baixo' },
              { value: 'VENCIDO', label: 'Vencido' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-32"
          />
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Novo Material
        </Button>
      </div>

      {showForm && (
        <Card title="Cadastrar Material" className="mb-6">
          <form onSubmit={handleCriar} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Nome" name="nome" required />
            <Input label="Unidade" name="unidade" defaultValue="un" />
            <Input label="Quantidade" name="quantidade" type="number" min="1" required />
            <Input label="Quantidade Mínima" name="quantidadeMinima" type="number" min="1" required />
            <Input label="Validade" name="validade" type="date" required />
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
                  <th className="px-4 py-3 text-left">Qtd</th>
                  <th className="px-4 py-3 text-left">Mín</th>
                  <th className="px-4 py-3 text-left">Validade</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Ações</th>
                </tr>
              </thead>
              <tbody>
                {materiais.map((m) => (
                  <tr key={m._id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3">{m.nome}</td>
                    <td className="px-4 py-3">{m.quantidade} {m.unidade}</td>
                    <td className="px-4 py-3">{m.quantidadeMinima}</td>
                    <td className="px-4 py-3">{formatDateBR(m.validade)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${statusColors[m.status]}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setShowMov(showMov === m._id ? null : m._id)}
                        className="mr-2 text-red-600 hover:underline"
                      >
                        Movimentar
                      </button>
                      <button
                        onClick={() => handleInativar(m._id)}
                        className="text-gray-500 hover:underline"
                      >
                        Inativar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showMov && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card title="Registrar Movimentação" className="w-full max-w-md">
            <form onSubmit={(e) => handleMovimentacao(e, showMov)} className="space-y-4">
              <Select
                label="Tipo"
                name="tipo"
                options={[
                  { value: 'entrada', label: 'Entrada' },
                  { value: 'saida', label: 'Saída' },
                ]}
              />
              <Input label="Quantidade" name="quantidade" type="number" min="1" required />
              <Input label="Observação" name="observacao" />
              <div className="flex gap-2">
                <Button type="submit" loading={actionLoading}>Confirmar</Button>
                <Button type="button" variant="secondary" onClick={() => setShowMov(null)}>Cancelar</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
