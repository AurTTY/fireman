'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { getRegistroByIdAction } from '@/actions/registros';
import { formatDateTimeBR } from '@/lib/utils';

export default function RegistroDetalhePage() {
  const params = useParams();
  const [registro, setRegistro] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRegistroByIdAction(params.id as string).then((result) => {
      if (result.success) setRegistro(result.data as Record<string, unknown>);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) return <LoadingSkeleton />;
  if (!registro) return <p className="text-red-500">Registro não encontrado</p>;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Registros', href: '/registros' }, { label: 'Detalhes' }]} />
      <Card title="Registro Técnico">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Equipamento</dt>
            <dd className="font-medium">{registro.equipamento as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Tipo</dt>
            <dd className="font-medium">{registro.tipoOcorrencia as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Responsável</dt>
            <dd className="font-medium">{registro.responsavelNome as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Data</dt>
            <dd className="font-medium">{formatDateTimeBR(registro.data as string)}</dd>
          </div>
        </dl>
        <div className="mt-4">
          <h4 className="text-sm text-gray-500">Descrição</h4>
          <p className="mt-1">{registro.descricao as string}</p>
        </div>
        {!registro.editavel && (
          <p className="mt-2 text-xs text-gray-400">Registro não editável (passou 24h)</p>
        )}
        {Array.isArray(registro.fotos) && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(registro.fotos as string[]).map((foto, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={foto} alt={`Foto ${i + 1}`} className="rounded-lg object-cover" loading="lazy" />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
