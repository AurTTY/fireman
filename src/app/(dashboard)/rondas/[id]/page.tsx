'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { getRondaByIdAction } from '@/actions/rondas';
import { formatDateTimeBR } from '@/lib/utils';

export default function RondaDetalhePage() {
  const params = useParams();
  const [ronda, setRonda] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRondaByIdAction(params.id as string).then((result) => {
      if (result.success) setRonda(result.data as Record<string, unknown>);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) return <LoadingSkeleton />;

  if (!ronda) {
    return <p className="text-red-500">Ronda não encontrada</p>;
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Rondas', href: '/rondas' },
          { label: 'Detalhes' },
        ]}
      />

      <Card title="Detalhes da Ronda">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Bombeiro</dt>
            <dd className="font-medium">{ronda.bombeiroNome as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Setor</dt>
            <dd className="font-medium">{ronda.setor as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Status</dt>
            <dd className="font-medium">{ronda.status as string}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Tempo Total</dt>
            <dd className="font-medium">
              {ronda.tempoTotal ? `${ronda.tempoTotal} min` : 'Em andamento'}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Início</dt>
            <dd className="font-medium">
              {formatDateTimeBR(ronda.horaInicio as string)}
            </dd>
          </div>
          {Boolean(ronda.horaFim) && (
            <div>
              <dt className="text-sm text-gray-500">Fim</dt>
              <dd className="font-medium">
                {formatDateTimeBR(ronda.horaFim as string)}
              </dd>
            </div>
          )}
        </dl>

        {Boolean(ronda.observacoes) && (
          <div className="mt-4">
            <h4 className="text-sm text-gray-500">Observações</h4>
            <p className="mt-1">{ronda.observacoes as string}</p>
          </div>
        )}

        {Array.isArray(ronda.fotos) && ronda.fotos.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(ronda.fotos as string[]).map((foto, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={foto}
                alt={`Foto ${i + 1}`}
                className="rounded-lg object-cover"
                loading="lazy"
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
