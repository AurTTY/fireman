import { format, parse, isValid, isFuture, differenceInMinutes, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { MaterialStatus, AlertaNivel } from '@/types';

export function formatDateBR(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: ptBR });
}

export function formatDateTimeBR(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd/MM/yyyy HH:mm', { locale: ptBR });
}

export function parseDateBR(dateStr: string): Date | null {
  const parsed = parse(dateStr, 'dd/MM/yyyy', new Date());
  return isValid(parsed) ? parsed : null;
}

export function validateNotFutureDate(date: Date): boolean {
  return !isFuture(date);
}

export function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11 || /^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cleaned[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10) rest = 0;
  if (rest !== parseInt(cleaned[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cleaned[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10) rest = 0;
  return rest === parseInt(cleaned[10]);
}

export function calcularTempoRonda(inicio: Date, fim: Date): number {
  return differenceInMinutes(fim, inicio);
}

export function calcularStatusMaterial(
  quantidade: number,
  quantidadeMinima: number,
  validade: Date
): { status: MaterialStatus; alerta?: AlertaNivel } {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const val = new Date(validade);
  val.setHours(0, 0, 0, 0);

  const diasRestantes = differenceInDays(val, hoje);

  if (diasRestantes <= 0) {
    return { status: 'VENCIDO', alerta: 'CRITICO' };
  }

  if (quantidade < quantidadeMinima) {
    return { status: 'BAIXO', alerta: 'REPOSICAO' };
  }

  if (diasRestantes <= 3) {
    return { status: 'OK', alerta: 'VERMELHO' };
  }

  if (diasRestantes <= 7) {
    return { status: 'OK', alerta: 'AMARELO' };
  }

  return { status: 'OK' };
}

export function generateJti(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getZodErrorMessage(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message || 'Dados inválidos';
}

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function actionResult<T>(
  data?: T,
  error?: string
): { success: boolean; data?: T; error?: string } {
  if (error) return { success: false, error };
  return { success: true, data };
}
