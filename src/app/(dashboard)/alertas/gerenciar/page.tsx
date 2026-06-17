'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'sonner';
import { connectDB } from '@/lib/mongodb';
import Alerta from '@/models/Alerta';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const TIPOS = ['material', 'checklist', 'ronda'];
const NIVEIS = ['AMARELO', 'VERMELHO', 'CRITICO', 'REPOSICAO'];

export default function GerenciarAlertasPage() {
  const [alertas, setAlertas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipo, setTipo] = useState('material');
  const [nivel, setNivel] = useState('AMARELO');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAlertas();
  }, []);

  async function loadAlertas() {
    try {
      setLoading(true);
      const response = await fetch('/api/alertas?action=list');
      if (response.ok) {
        const data = await response.json();
        setAlertas(data);
      } else {
        toast.error('Erro ao carregar alertas');
      }
    } catch (error) {
      toast.error('Erro ao carregar alertas');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch('/api/alertas?action=create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo, descricao, tipo, nivel }),
      });

      if (response.ok) {
        toast.success('Alerta criado com sucesso!');
        setTitulo('');
        setDescricao('');
        setTipo('material');
        setNivel('AMARELO');
        setShowForm(false);
        await loadAlertas();
      } else {
        toast.error('Erro ao criar alerta');
      }
    } catch (error) {
      toast.error('Erro ao criar alerta');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Tem certeza que deseja desativar este alerta?')) return;

    try {
      const response = await fetch('/api/alertas?action=delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        toast.success('Alerta desativado com sucesso!');
        await loadAlertas();
      } else {
        toast.error('Erro ao desativar alerta');
      }
    } catch (error) {
      toast.error('Erro ao desativar alerta');
    }
  }

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'AMARELO':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'VERMELHO':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'CRITICO':
        return 'bg-red-200 text-red-900 dark:bg-red-900/50 dark:text-red-300';
      case 'REPOSICAO':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Gerenciar Alertas
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Crie alertas que serão exibidos para todos os usuários
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Alerta
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Criar Novo Alerta
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Título"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Falta de equipamento"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Descrição
              </label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o alerta..."
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tipo
                </label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nível
                </label>
                <select
                  value={nivel}
                  onChange={(e) => setNivel(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                >
                  {NIVEIS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                loading={submitting}
                className="flex-1"
              >
                Criar Alerta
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

      {/* Alertas List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando alertas...</p>
          </div>
        ) : alertas.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Nenhum alerta criado ainda.
            </p>
          </div>
        ) : (
          alertas.map((alerta) => (
            <div
              key={alerta._id}
              className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4 flex items-start justify-between hover:shadow-lg transition-shadow"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {alerta.titulo}
                  </h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getNivelColor(alerta.nivel)}`}>
                    {alerta.nivel}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {alerta.descricao}
                </p>
                <p className="text-xs text-gray-500">
                  Tipo: {alerta.tipo.charAt(0).toUpperCase() + alerta.tipo.slice(1)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(alerta._id)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Desativar alerta"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
