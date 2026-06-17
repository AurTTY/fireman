import { describe, it, expect } from 'vitest';
import { validateCPF, calcularTempoRonda, calcularStatusMaterial } from '@/lib/utils';

describe('validateCPF', () => {
  it('valida CPF correto', () => {
    expect(validateCPF('529.982.247-25')).toBe(true);
  });

  it('rejeita CPF inválido', () => {
    expect(validateCPF('111.111.111-11')).toBe(false);
    expect(validateCPF('123')).toBe(false);
  });
});

describe('calcularTempoRonda', () => {
  it('calcula diferença em minutos', () => {
    const inicio = new Date('2024-01-01T10:00:00');
    const fim = new Date('2024-01-01T10:30:00');
    expect(calcularTempoRonda(inicio, fim)).toBe(30);
  });
});

describe('calcularStatusMaterial', () => {
  it('retorna VENCIDO quando validade passou', () => {
    const ontem = new Date();
    ontem.setDate(ontem.getDate() - 1);
    const result = calcularStatusMaterial(10, 5, ontem);
    expect(result.status).toBe('VENCIDO');
    expect(result.alerta).toBe('CRITICO');
  });

  it('retorna BAIXO quando quantidade abaixo do mínimo', () => {
    const validade = new Date();
    validade.setDate(validade.getDate() + 30);
    const result = calcularStatusMaterial(2, 5, validade);
    expect(result.status).toBe('BAIXO');
    expect(result.alerta).toBe('REPOSICAO');
  });

  it('retorna OK quando estoque e validade adequados', () => {
    const validade = new Date();
    validade.setDate(validade.getDate() + 30);
    const result = calcularStatusMaterial(10, 5, validade);
    expect(result.status).toBe('OK');
  });
});
