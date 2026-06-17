'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Input';
import { SETORES_RONDA, RONDA_TEMPO_MINIMO, RONDA_TEMPO_MAXIMO } from '@/lib/constants';
import {
  iniciarRondaAction,
  finalizarRondaAction,
  getRondaAtivaAction,
} from '@/actions/rondas';
import { Cronometro } from '@/components/rondas/Cronometro';
import { PhotoUpload } from '@/components/ui/PhotoUpload';

export default function NovaRondaPage() {
  const router = useRouter();
  const [rondaAtiva, setRondaAtiva] = useState<{
    _id: string;
    setor: string;
    horaInicio: string | Date;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [fotos, setFotos] = useState<string[]>([]);

  const carregarRonda = useCallback(async () => {
    const result = await getRondaAtivaAction();
    if (result.success && result.data) {
      setRondaAtiva(result.data as unknown as typeof rondaAtiva);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregarRonda();
  }, [carregarRonda]);

  async function handleIniciar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await iniciarRondaAction(formData);

    if (result.success) {
      toast.success('Ronda iniciada!');
      await carregarRonda();
    } else {
      toast.error(result.error || 'Erro ao iniciar ronda');
    }
    setActionLoading(false);
  }

  async function handleFinalizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rondaAtiva) return;

    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set('fotos', JSON.stringify(fotos));

    const result = await finalizarRondaAction(rondaAtiva._id, formData);

    if (result.success) {
      if (result.data?.alertaTempoExcedido) {
        toast.warning('Ronda finalizada com tempo acima de 120 minutos!');
      } else {
        toast.success(`Ronda finalizada! Tempo: ${result.data?.tempoTotal} min`);
      }
      router.push('/rondas');
    } else {
      toast.error(result.error || 'Erro ao finalizar ronda');
    }
    setActionLoading(false);
  }

  if (loading) {
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: 'Rondas', href: '/rondas' },
            { label: 'Nova Ronda' },
          ]}
        />
        <p>Carregando...</p>
      </div>
    );
  }

  if (rondaAtiva) {
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: 'Rondas', href: '/rondas' },
            { label: 'Ronda em Andamento' },
          ]}
        />

        <Card title="Ronda em Andamento" subtitle={`Setor: ${rondaAtiva.setor}`}>
          <Cronometro horaInicio={new Date(rondaAtiva.horaInicio)} />

          <form onSubmit={handleFinalizar} className="mt-6 space-y-4">
            <Textarea
              label="Observações (obrigatório)"
              name="observacoes"
              required
              rows={4}
              placeholder="Descreva o que foi verificado durante a ronda..."
            />

            <PhotoUpload fotos={fotos} onChange={setFotos} label="Fotos (opcional)" />

            <p className="text-xs text-gray-500">
              Tempo mínimo: {RONDA_TEMPO_MINIMO} min | Máximo recomendado:{' '}
              {RONDA_TEMPO_MAXIMO} min
            </p>

            <Button type="submit" loading={actionLoading} className="w-full">
              Finalizar Ronda
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Rondas', href: '/rondas' },
          { label: 'Iniciar Ronda' },
        ]}
      />

      <Card title="Iniciar Nova Ronda">
        <form onSubmit={handleIniciar} className="space-y-4">
          <Select
            label="Setor/Área"
            name="setor"
            required
            options={[
              { value: '', label: 'Selecione o setor...' },
              ...SETORES_RONDA.map((s) => ({ value: s, label: s })),
            ]}
          />

          <Button type="submit" loading={actionLoading} className="w-full">
            Iniciar Ronda
          </Button>
        </form>
      </Card>
    </div>
  );
}
