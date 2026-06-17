'use client';

import { useEffect, useState } from 'react';
import {
  Footprints,
  Clock,
  AlertTriangle,
  ClipboardCheck,
  Bell,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { StatCard, Card, LoadingSkeleton } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { formatDateTimeBR } from '@/lib/utils';

interface DashboardData {
  cards: {
    rondasHoje: number;
    rondasEmAndamento: number;
    tempoMedio: number;
    checklistsPendentes: number;
    alertasAtivos: number;
    checklistsProblemaHoje: number;
  };
  ultimasRondas: Array<{
    _id: string;
    bombeiroNome: string;
    setor: string;
    tempoTotal?: number;
    data: string;
  }>;
  alertasUrgentes: Array<{
    _id: string;
    titulo: string;
    descricao: string;
    nivel: string;
  }>;
  rondasPorDiaSemana: Array<{ dia: string; total: number }>;
  checklistsPorTipo: Array<{ tipo: string; total: number }>;
}

const PIE_COLORS = ['#dc2626', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => {
        if (res.status === 503) setFallback(true);
        return res.json();
      })
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Dashboard' }]} />
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  const cards = data?.cards;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Dashboard' }]} />

      {fallback && (
        <div className="mb-4 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
          Dados em cache — conexão com banco pode estar indisponível
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/rondas/nova">
          <Button>Iniciar Ronda</Button>
        </Link>
        <Link href="/checklists/novo">
          <Button variant="secondary">Novo Checklist</Button>
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Rondas Hoje"
          value={cards?.rondasHoje ?? 0}
          icon={<Footprints className="h-5 w-5" />}
          color="red"
        />
        <StatCard
          title="Em Andamento"
          value={cards?.rondasEmAndamento ?? 0}
          icon={<Clock className="h-5 w-5" />}
          color="blue"
        />
        <StatCard
          title="Tempo Médio (7d)"
          value={`${cards?.tempoMedio ?? 0} min`}
          icon={<TrendingUp className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="Pendências"
          value={cards?.checklistsPendentes ?? 0}
          icon={<ClipboardCheck className="h-5 w-5" />}
          color="yellow"
        />
        <StatCard
          title="Alertas Ativos"
          value={cards?.alertasAtivos ?? 0}
          icon={<Bell className="h-5 w-5" />}
          color="purple"
        />
        <StatCard
          title="Problemas Hoje"
          value={cards?.checklistsProblemaHoje ?? 0}
          icon={<AlertTriangle className="h-5 w-5" />}
          color="red"
        />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Rondas por Dia da Semana">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data?.rondasPorDiaSemana || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Checklists por Tipo">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data?.checklistsPorTipo || []}
                dataKey="total"
                nameKey="tipo"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={(props) => {
                  const entry = props as { tipo?: string; total?: number; name?: string; value?: number };
                  const label = entry.tipo || entry.name || '';
                  const total = entry.total ?? entry.value ?? 0;
                  return `${label}: ${total}`;
                }}
              >
                {(data?.checklistsPorTipo || []).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Últimas 5 Rondas">
          <div className="space-y-3">
            {(data?.ultimasRondas || []).map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-800"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {r.bombeiroNome}
                  </p>
                  <p className="text-sm text-gray-500">{r.setor}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-gray-900 dark:text-white">
                    {r.tempoTotal} min
                  </p>
                  <p className="text-gray-500">
                    {formatDateTimeBR(r.data)}
                  </p>
                </div>
              </div>
            ))}
            {(!data?.ultimasRondas || data.ultimasRondas.length === 0) && (
              <p className="text-sm text-gray-500">Nenhuma ronda registrada</p>
            )}
          </div>
        </Card>

        <Card title="Alertas Urgentes (3 dias)">
          <div className="space-y-3">
            {(data?.alertasUrgentes || []).map((a) => (
              <div
                key={a._id}
                className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-900/20"
              >
                <p className="font-medium text-red-800 dark:text-red-400">
                  {a.titulo}
                </p>
                <p className="text-sm text-red-600 dark:text-red-300">
                  {a.descricao}
                </p>
              </div>
            ))}
            {(!data?.alertasUrgentes || data.alertasUrgentes.length === 0) && (
              <p className="text-sm text-gray-500">Nenhum alerta urgente</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
