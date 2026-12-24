/** @jest-environment node */
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import database from '../src/lib/db.js';
import handler from '../src/pages/api/v1/passos/index.js';

const passos = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  nome: `Passo ${i + 1}`,
  perna_inicio: i < 20 ? 'direita' : 'esquerda',
  total_pisadas: 3,
}));

async function chamar(query = {}, method = 'GET') {
  const res = {
    status(codigo) {
      this.codigo = codigo;
      return this;
    },
    json(corpo) {
      this.corpo = corpo;
      return this;
    },
  };
  await handler({ method, query }, res);
  return res;
}

describe('API /api/v1/passos', () => {
  let query;

  beforeEach(() => {
    query = jest
      .spyOn(database, 'query')
      .mockResolvedValue({ rows: passos, rowCount: passos.length });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('gera 10 passos por padrão', async () => {
    const { codigo, corpo } = await chamar();

    expect(codigo).toBe(200);
    expect(corpo.dados).toHaveLength(10);
    expect(corpo.total).toBe(40);
    expect(corpo.total_pisadas).toBe(30);
  });

  it.each(['1', '40', '50'])('alterna as pernas começando pela direita (tamanho %s)', async (n) => {
    const { corpo } = await chamar({ tamanho: n });

    expect(corpo.dados).toHaveLength(Number(n));
    corpo.dados.forEach((passo, i) => {
      expect(passo.perna_inicio).toBe(i % 2 === 0 ? 'direita' : 'esquerda');
    });
  });

  it('não repete passos enquanto houver inéditos', async () => {
    const { corpo } = await chamar({ tamanho: '40' });

    expect(new Set(corpo.dados.map((p) => p.id)).size).toBe(40);
  });

  it('lista todos os passos', async () => {
    const { codigo, corpo } = await chamar({ tipo: 'todos' });

    expect(codigo).toBe(200);
    expect(corpo.dados).toEqual(passos);
  });

  it.each(['0', '51', '-1', 'abc', '5abc', '2.5', ''])('rejeita tamanho "%s"', async (tamanho) => {
    const { codigo } = await chamar({ tamanho });

    expect(codigo).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it('rejeita tipo desconhecido', async () => {
    const { codigo } = await chamar({ tipo: 'xyz' });

    expect(codigo).toBe(400);
  });

  it('rejeita métodos diferentes de GET', async () => {
    const { codigo } = await chamar({}, 'POST');

    expect(codigo).toBe(405);
  });

  it('retorna 500 sem expor detalhes quando o banco falha', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    query.mockRejectedValue(new Error('detalhe interno'));

    const { codigo, corpo } = await chamar();

    expect(codigo).toBe(500);
    expect(JSON.stringify(corpo)).not.toContain('detalhe interno');
  });
});
