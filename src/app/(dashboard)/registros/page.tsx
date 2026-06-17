'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card, LoadingSkeleton } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { PhotoUpload } from '@/components/ui/PhotoUpload';
import { criarRegistroTecnicoAction, getRegistrosAction } from '@/actions/registros';
import { TIPOS_OCORRENCIA } from '@/lib/constants';
import { formatDateTimeBR } from '@/lib/utils';

export default function RegistrosPage() {
  const router = useRouter();
  const [registros, setRegistros] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [fotos, setFotos] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  function carregar() {
    setLoading(true);
    getRegistrosAction({ search: search || undefined }).then((result) => {
      if (result.success && result.data) {
        setRegistros(result.data.registros);
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    carregar();
  }, [search]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (fotos.length === 0) {
      toast.error('Foto é obrigatória');
      return;
    }

    setActionLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set('fotos', JSON.stringify(fotos));

    const result = await criarRegistroTecnicoAction(formData);

    if (result.success) {
      toast.success('Registro técnico criado!');
      setShowForm(false);
      setFotos([]);
      carregar();
    } else {
      toast.error(result.error || 'Erro ao criar registro');
    }
    setActionLoading(false);
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Registros Técnicos' }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Novo Registro
        </Button>
      </div>

      {showForm && (
        <Card title="Novo Registro Técnico" className="mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Tipo de Ocorrência"
              name="tipoOcorrencia"
              required
              options={[
                { value: '', label: 'Selecione...' },
                ...TIPOS_OCORRENCIA.map((t) => ({ value: t, label: t })),
              ]}
            />
            <Input label="Equipamento" name="equipamento" required />
            <Textarea
              label="Descrição Técnica (mín. 50 caracteres)"
              name="descricao"
              required
              minLength={50}
              rows={4}
            />
            <PhotoUpload fotos={fotos} onChange={setFotos} label="Fotos (obrigatório)" required />
            <Button type="submit" loading={actionLoading}>Salvar Registro</Button>
          </form>
        </Card>
      )}

      <Card>
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-3">
            {registros.map((r) => (
              <div key={r._id as string} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{r.equipamento as string}</p>
                    <p className="text-sm text-gray-500">{r.tipoOcorrencia as string}</p>
                    <p className="mt-1 text-sm">{r.responsavelNome as string} — {formatDateTimeBR(r.data as string)}</p>
                  </div>
                  <button
                    onClick={() => router.push(`/registros/${r._id}`)}
                    className="text-red-600 hover:underline text-sm"
                  >
                    Ver
                  </button>
                </div>
              </div>
            ))}
            {registros.length === 0 && (
              <p className="py-8 text-center text-gray-500">Nenhum registro encontrado</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
