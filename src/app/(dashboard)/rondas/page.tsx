'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { getRondasAction } from '@/actions/rondas';
import { formatDateTimeBR } from '@/lib/utils';

interface Ronda {
  _id: string;
  bombeiroNome: string;
  setor: string;
  status: string;
  tempoTotal?: number;
  data: string;
  horaInicio: string;
}

export default function RondasPage() {
  const [rondas, setRondas] = useState<Ronda[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    getRondasAction({ page, status: status || undefined, search: search || undefined })
      .then((result) => {
        if (result.success && result.data) {
          setRondas(result.data.rondas as unknown as Ronda[]);
          setPages(result.data.pages);
        }
      })
      .finally(() => setLoading(false));
  }, [page, status, search]);

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Rondas' }]} />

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
              { value: '', label: 'Todos os status' },
              { value: 'em_andamento', label: 'Em andamento' },
              { value: 'finalizada', label: 'Finalizada' },
            ]}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-40"
          />
        </div>
        <Link href="/rondas/nova">
          <Button>
            <Plus className="h-4 w-4" />
            Iniciar Ronda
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
                  <th className="px-4 py-3 text-left font-medium">Bombeiro</th>
                  <th className="px-4 py-3 text-left font-medium">Setor</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Tempo</th>
                  <th className="px-4 py-3 text-left font-medium">Data</th>
                  <th className="px-4 py-3 text-left font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {rondas.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="px-4 py-3">{r.bombeiroNome}</td>
                    <td className="px-4 py-3">{r.setor}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          r.status === 'em_andamento'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {r.status === 'em_andamento' ? 'Em andamento' : 'Finalizada'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.tempoTotal ? `${r.tempoTotal} min` : '-'}
                    </td>
                    <td className="px-4 py-3">{formatDateTimeBR(r.data)}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/rondas/${r._id}`}
                        className="text-red-600 hover:underline"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rondas.length === 0 && (
              <p className="py-8 text-center text-gray-500">Nenhuma ronda encontrada</p>
            )}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span className="flex items-center px-3 text-sm">
              {page} / {pages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
