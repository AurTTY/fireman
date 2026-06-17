'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { exportPDF, exportExcel } from '@/lib/export';

type RelatorioTipo = 'diario' | 'semanal' | 'desempenho';

export default function RelatoriosPage() {
  const [tipo, setTipo] = useState<RelatorioTipo>('diario');
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  async function gerarRelatorio() {
    setLoading(true);
    try {
      let url = '';
      if (tipo === 'diario') {
        url = '/api/relatorios/diario';
      } else if (tipo === 'semanal') {
        url = '/api/relatorios/semanal';
      } else {
        url = `/api/relatorios/desempenho?dataInicio=${dataInicio}&dataFim=${dataFim}`;
      }

      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok) {
        toast.error(json.error || 'Erro ao gerar relatório');
        return;
      }

      setData(json);
      toast.success('Relatório gerado!');
    } catch {
      toast.error('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  }

  function handleExportPDF() {
    if (!data) return;
    exportPDF(`Relatório ${tipo}`, data);
    toast.success('PDF exportado!');
  }

  function handleExportExcel() {
    if (!data) return;
    exportExcel(`relatorio-${tipo}`, data);
    toast.success('Excel exportado!');
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Relatórios' }]} />

      <Card title="Gerar Relatório">
        <div className="mb-4 flex flex-wrap gap-2">
          {(['diario', 'semanal', 'desempenho'] as RelatorioTipo[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTipo(t); setData(null); }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                tipo === t
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {t === 'diario' ? 'Diário' : t === 'semanal' ? 'Semanal' : 'Desempenho'}
            </button>
          ))}
        </div>

        {tipo === 'desempenho' && (
          <div className="mb-4 flex gap-4">
            <Input label="Data Início" type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
            <Input label="Data Fim" type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </div>
        )}

        <Button onClick={gerarRelatorio} loading={loading}>
          Gerar Relatório
        </Button>
      </Card>

      {data && (
        <Card title="Resultado" className="mt-6">
          <div className="mb-4 flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportPDF}>
              Exportar PDF
            </Button>
            {(tipo === 'semanal' || tipo === 'desempenho') && (
              <Button variant="secondary" size="sm" onClick={handleExportExcel}>
                Exportar Excel
              </Button>
            )}
          </div>

          <pre className="overflow-auto rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
            {JSON.stringify(data, null, 2)}
          </pre>
        </Card>
      )}
    </div>
  );
}
