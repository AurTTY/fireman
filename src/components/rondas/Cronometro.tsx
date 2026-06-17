'use client';

import { useEffect, useState } from 'react';

interface CronometroProps {
  horaInicio: Date;
}

export function Cronometro({ horaInicio }: CronometroProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - horaInicio.getTime()) / 1000);
      setElapsed(diff);
    }, 1000);
    return () => clearInterval(interval);
  }, [horaInicio]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  const formatted = [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    seconds.toString().padStart(2, '0'),
  ].join(':');

  return (
    <div className="text-center">
      <p className="text-sm text-gray-500">Tempo decorrido</p>
      <p className="font-mono text-5xl font-bold text-red-600 dark:text-red-400">
        {formatted}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        {Math.floor(elapsed / 60)} minutos
      </p>
    </div>
  );
}
