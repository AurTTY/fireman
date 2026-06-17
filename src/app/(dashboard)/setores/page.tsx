'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { getSetoresAction, criarSetorAction, deletarSetorAction } from '@/actions/setores';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'sonner';

export default function SetoresPage() {
  const [setores, setSetores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSetores();
  }, []);

  async function loadSetores() {
    try {
      setLoading(true);
      const result = await getSetoresAction();
      if (result.success) {
        setSetores(result.data || []);
      } else {
        toast.error(result.error || 'Erro ao carregar setores');
      }
    } catch (error) {
      toast.error('Erro ao carregar setores');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('nome', nome);
      formData.append('descricao', descricao);

      const result = await criarSetorAction(formData);

      if (result.success) {
        toast.success('Setor criado com sucesso!');
        setNome('');
        setDescricao('');
        setShowForm(false);
        await loadSetores();
      } else {
        toast.error(result.error || 'Erro ao criar setor');
      }
    } catch (error) {
      toast.error('Erro ao criar setor');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Tem certeza que deseja desativar este setor?')) return;

    try {
      const result = await deletarSetorAction(id);
      if (result.success) {
        toast.success('Setor desativado com sucesso!');
        await loadSetores();
      } else {
        toast.error(result.error || 'Erro ao desativar setor');
      }
    } catch (error) {
      toast.error('Erro ao desativar setor');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Setores/Áreas
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie os setores de patrulha
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Setor
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Criar Novo Setor
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nome do Setor"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Setor Norte, Zona Centro"
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Descrição (opcional)
              </label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Cobertura da região norte da cidade"
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div className="flex gap-3">
              <Button
                type="submit"
                loading={submitting}
                className="flex-1"
              >
                Criar Setor
              </Button>
              <Button
                type="button"
                onClick={() => setShowForm(false)}
                variant="secondary"
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Setores List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando setores...</p>
          </div>
        ) : setores.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Nenhum setor criado ainda. Crie um para começar!
            </p>
          </div>
        ) : (
          setores.map((setor) => (
            <div
              key={setor._id}
              className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between hover:shadow-lg transition-shadow"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {setor.nome}
                </h3>
                {setor.descricao && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {setor.descricao}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(setor._id)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Desativar setor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
