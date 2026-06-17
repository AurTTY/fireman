'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getAlertasAction, confirmarAlertaAction } from '@/actions/alertas';
import { getCurrentUserAction } from '@/actions/auth';
import { formatDateTimeBR } from '@/lib/utils';

const nivelColors: Record<string, string> = {
  AMARELO: 'border-yellow-400 bg-yellow-50',
  VERMELHO: 'border-red-400 bg-red-50',
  CRITICO: 'border-red-600 bg-red-100',
  REPOSICAO: 'border-orange-400 bg-orange-50',
};

export default function AlertasPage() {
  const [alertas, setAlertas] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [canConfirm, setCanConfirm] = useState(false);

  function carregar() {
    getAlertasAction().then((result) => {
      if (result.success && result.data) {
        setAlertas(result.data);
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    carregar();
    getCurrentUserAction().then((result) => {
      if (result.success && result.data) {
        setCanConfirm(['ADMIN', 'SUPERVISOR'].includes(result.data.role));
      }
    });
  }, []);

  async function handleConfirmar(id: string) {
    const result = await confirmarAlertaAction(id);
    if (result.success) {
      toast.success('Alerta confirmado');
      carregar();
    } else {
      toast.error(result.error || 'Erro ao confirmar');
    }
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Alertas' }]} />

      <Card title="Alertas Ativos">
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-3">
            {alertas.map((a) => (
              <div
                key={a._id as string}
                className={`rounded-lg border-l-4 p-4 ${nivelColors[a.nivel as string] || ''}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{a.titulo as string}</p>
                    <p className="text-sm text-gray-600">{a.descricao as string}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {a.tipo as string} — {formatDateTimeBR(a.createdAt as string)}
                    </p>
                  </div>
                  {canConfirm && Boolean(a.ativo) && (
                    <Button size="sm" variant="secondary" onClick={() => handleConfirmar(a._id as string)}>
                      Confirmar
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {alertas.length === 0 && (
              <p className="py-8 text-center text-gray-500">Nenhum alerta ativo</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
