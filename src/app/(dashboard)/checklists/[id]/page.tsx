'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { getChecklistByIdAction } from '@/actions/checklists';
import { formatDateTimeBR } from '@/lib/utils';

export default function ChecklistDetalhePage() {
  const params = useParams();
  const [checklist, setChecklist] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChecklistByIdAction(params.id as string).then((result) => {
      if (result.success) setChecklist(result.data as Record<string, unknown>);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) return <LoadingSkeleton />;

  if (!checklist) return <p className="text-red-500">Checklist não encontrado</p>;

  const itens = checklist.itens as Array<{
    descricao: string;
    status: string;
    observacao?: string;
    foto?: string;
  }>;

  const statusColors: Record<string, string> = {
    OK: 'text-green-600 bg-green-50',
    ATENCAO: 'text-yellow-600 bg-yellow-50',
    PROBLEMA: 'text-red-600 bg-red-50',
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Checklists', href: '/checklists' },
          { label: 'Detalhes' },
        ]}
      />

      <Card title={`Checklist - ${checklist.tipo as string}`}>
        <dl className="mb-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Equipe</dt>
            <dd className="font-medium">{checklist.equipe as string}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Responsável</dt>
            <dd className="font-medium">{checklist.responsavelNome as string}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Data</dt>
            <dd className="font-medium">{formatDateTimeBR(checklist.data as string)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Status</dt>
            <dd className="font-medium capitalize">{checklist.status as string}</dd>
          </div>
        </dl>

        <div className="space-y-3">
          {itens.map((item, i) => (
            <div key={i} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <p className="font-medium">{item.descricao}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[item.status]}`}>
                  {item.status}
                </span>
              </div>
              {item.observacao && (
                <p className="mt-2 text-sm text-gray-600">{item.observacao}</p>
              )}
              {item.foto && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.foto} alt="Evidência" className="mt-2 h-32 rounded-lg object-cover" loading="lazy" />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
