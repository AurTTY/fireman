'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { getChecklistsAction } from '@/actions/checklists';
import { formatDateTimeBR } from '@/lib/utils';
import { CHECKLIST_TIPOS } from '@/lib/constants';

interface Checklist {
  _id: string;
  tipo: string;
  equipe: string;
  responsavelNome: string;
  status: string;
  data: string;
  itens: Array<{ status: string }>;
}

export default function ChecklistsPage() {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [tipo, setTipo] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    getChecklistsAction({ page, tipo: tipo || undefined, search: search || undefined })
      .then((result) => {
        if (result.success && result.data) {
          setChecklists(result.data.checklists as unknown as Checklist[]);
          setPages(result.data.pages);
        }
      })
      .finally(() => setLoading(false));
  }, [page, tipo, search]);

  const statusColor = (status: string) => {
    const map: Record<string, string> = {
      OK: 'bg-green-100 text-green-700',
      ATENCAO: 'bg-yellow-100 text-yellow-700',
      PROBLEMA: 'bg-red-100 text-red-700',
    };
    return map[status] || '';
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Checklists' }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Buscar..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-48"
          />
          <Select
            options={[
              { value: '', label: 'Todos os tipos' },
              ...CHECKLIST_TIPOS.map((t) => ({ value: t, label: t })),
            ]}
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value);
              setPage(1);
            }}
            className="w-40"
          />
        </div>
        <Link href="/checklists/novo">
          <Button>
            <Plus className="h-4 w-4" />
            Novo Checklist
          </Button>
        </Link>
      </div>

      <Card>
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left">Tipo</th>
                  <th className="px-4 py-3 text-left">Equipe</th>
                  <th className="px-4 py-3 text-left">Responsável</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Itens</th>
                  <th className="px-4 py-3 text-left">Data</th>
                  <th className="px-4 py-3 text-left">Ações</th>
                </tr>
              </thead>
              <tbody>
                {checklists.map((c) => {
                  const problemas = c.itens?.filter((i) => i.status === 'PROBLEMA').length || 0;
                  return (
                    <tr key={c._id} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="px-4 py-3 capitalize">{c.tipo}</td>
                      <td className="px-4 py-3 text-xs">{c.equipe}</td>
                      <td className="px-4 py-3">{c.responsavelNome}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            c.status === 'finalizado'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {problemas > 0 && (
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                            {problemas} problema(s)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{formatDateTimeBR(c.data)}</td>
                      <td className="px-4 py-3">
                        <Link href={`/checklists/${c._id}`} className="text-red-600 hover:underline">
                          Ver
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {checklists.length === 0 && (
              <p className="py-8 text-center text-gray-500">Nenhum checklist encontrado</p>
            )}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Anterior
            </Button>
            <span className="flex items-center px-3 text-sm">{page} / {pages}</span>
            <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Próxima
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
