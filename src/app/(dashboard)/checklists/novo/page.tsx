'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Input';
import { PhotoUpload } from '@/components/ui/PhotoUpload';
import { CHECKLIST_TIPOS, CHECKLIST_TIPOS_POR_EQUIPE } from '@/lib/constants';
import {
  criarChecklistAction,
  getChecklistTemplateAction,
} from '@/actions/checklists';
import { getCurrentUserAction } from '@/actions/auth';
import type { ChecklistTipo, ItemStatus } from '@/types';

interface ChecklistItem {
  descricao: string;
  status: ItemStatus | '';
  observacao: string;
  foto: string;
}

export default function NovoChecklistPage() {
  const router = useRouter();
  const [tipo, setTipo] = useState<ChecklistTipo | ''>('');
  const [itens, setItens] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [equipe, setEquipe] = useState('');
  const [tiposPermitidos, setTiposPermitidos] = useState<ChecklistTipo[]>([]);

  useEffect(() => {
    getCurrentUserAction().then((result) => {
      if (result.success && result.data) {
        const user = result.data;
        setEquipe(user.equipe || '');
        if (user.role === 'ADMIN' || user.role === 'SUPERVISOR') {
          setTiposPermitidos([...CHECKLIST_TIPOS]);
        } else if (user.equipe) {
          setTiposPermitidos(
            CHECKLIST_TIPOS_POR_EQUIPE[user.equipe as keyof typeof CHECKLIST_TIPOS_POR_EQUIPE] || []
          );
        }
      }
    });
  }, []);

  async function handleTipoChange(newTipo: ChecklistTipo) {
    setTipo(newTipo);
    const result = await getChecklistTemplateAction(newTipo);
    if (result.success && result.data) {
      setItens(result.data.itens as ChecklistItem[]);
    }
  }

  function updateItem(index: number, field: keyof ChecklistItem, value: string) {
    setItens((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tipo) {
      toast.error('Selecione o tipo de checklist');
      return;
    }

    const incompletos = itens.some((i) => !i.status);
    if (incompletos) {
      toast.error('Todos os itens devem ser preenchidos');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.set('tipo', tipo);
    formData.set('itens', JSON.stringify(itens));

    const result = await criarChecklistAction(formData);

    if (result.success) {
      toast.success('Checklist finalizado com sucesso!');
      router.push('/checklists');
    } else {
      toast.error(result.error || 'Erro ao criar checklist');
    }
    setLoading(false);
  }

  const statusOptions = [
    { value: 'OK', label: 'OK', color: 'border-green-500 bg-green-50' },
    { value: 'ATENCAO', label: 'ATENÇÃO', color: 'border-yellow-500 bg-yellow-50' },
    { value: 'PROBLEMA', label: 'PROBLEMA', color: 'border-red-500 bg-red-50' },
  ];

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Checklists', href: '/checklists' },
          { label: 'Novo Checklist' },
        ]}
      />

      <Card title="Novo Checklist">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Select
            label="Tipo de Checklist"
            value={tipo}
            onChange={(e) => handleTipoChange(e.target.value as ChecklistTipo)}
            options={[
              { value: '', label: 'Selecione...' },
              ...tiposPermitidos.map((t) => ({ value: t, label: t })),
            ]}
          />

          {equipe && (
            <p className="text-sm text-gray-500">Equipe: {equipe}</p>
          )}

          {itens.length > 0 && (
            <div className="space-y-4">
              {itens.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                >
                  <p className="mb-3 font-medium">{item.descricao}</p>

                  <div className="mb-3 flex flex-wrap gap-2">
                    {statusOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateItem(index, 'status', opt.value)}
                        className={`rounded-lg border-2 px-4 py-2 text-sm font-medium transition-colors ${
                          item.status === opt.value
                            ? opt.color
                            : 'border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {item.status === 'PROBLEMA' && (
                    <div className="space-y-3 border-t border-gray-100 pt-3 dark:border-gray-800">
                      <Textarea
                        label="Observação (obrigatório)"
                        value={item.observacao}
                        onChange={(e) => updateItem(index, 'observacao', e.target.value)}
                        rows={2}
                        required
                      />
                      <PhotoUpload
                        fotos={item.foto ? [item.foto] : []}
                        onChange={(fotos) => updateItem(index, 'foto', fotos[0] || '')}
                        label="Foto (obrigatório)"
                        max={1}
                        required
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tipo && (
            <Button type="submit" loading={loading} className="w-full">
              Finalizar Checklist
            </Button>
          )}
        </form>
      </Card>
    </div>
  );
}
