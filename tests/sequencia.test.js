/** @jest-environment node */
import { describe, it, expect } from '@jest/globals';
import {
  ajustarTamanho,
  gerarSequencia,
  proximaPerna,
  sequenciaParaTexto,
  textoParaSequencia,
  trocarPasso,
} from '../src/lib/sequencia.js';

const p = (id, perna_inicio, total_pisadas) => ({
  id,
  nome: `P${id}`,
  perna_inicio,
  total_pisadas,
});
const passos = [
  p(1, 'direita', 3),
  p(2, 'direita', 5),
  p(3, 'direita', 5),
  p(4, 'esquerda', 3),
  p(5, 'esquerda', 5),
  p(6, 'esquerda', 6),
  p(7, 'esquerda', 9),
];
const REPETICOES = 200;

function esperarEncaixe(sequencia) {
  for (let i = 1; i < sequencia.length; i++) {
    expect(sequencia[i].perna_inicio).toBe(proximaPerna(sequencia[i - 1]));
  }
}

describe('sequência', () => {
  it('ímpar troca a perna e par mantém', () => {
    expect(proximaPerna(passos[0])).toBe('esquerda');
    expect(proximaPerna(passos[5])).toBe('esquerda');
  });

  it('sempre encaixa as pernas e não repete o mesmo passo em seguida', () => {
    for (let n = 0; n < REPETICOES; n++) {
      const sequencia = gerarSequencia(passos, 50);
      expect(sequencia).toHaveLength(50);
      expect(sequencia[0].perna_inicio).toBe('direita');
      esperarEncaixe(sequencia);
      sequencia.slice(1).forEach((passo, i) => expect(passo.id).not.toBe(sequencia[i].id));
    }
  });

  it('só repete um passo depois de usar os outros da mesma perna', () => {
    for (let n = 0; n < REPETICOES; n++) {
      const direitas = gerarSequencia(passos, 12)
        .filter((passo) => passo.perna_inicio === 'direita')
        .slice(0, 3);
      expect(new Set(direitas.map((passo) => passo.id)).size).toBe(direitas.length);
    }
  });

  it('não volta ao mesmo passo na vez seguinte da mesma perna', () => {
    for (let n = 0; n < REPETICOES; n++) {
      const direitas = gerarSequencia(passos, 50).filter((p) => p.perna_inicio === 'direita');
      direitas.slice(1).forEach((passo, i) => expect(passo.id).not.toBe(direitas[i].id));
    }
  });

  it('muda o tamanho sem mexer nos passos que ficam', () => {
    const base = gerarSequencia(passos, 6);
    expect(ajustarTamanho(base, passos, 4)).toEqual(base.slice(0, 4));
    const maior = ajustarTamanho(base, passos, 9);
    expect(maior.slice(0, 6)).toEqual(base);
    esperarEncaixe(maior);
  });

  it('troca só o passo pedido e mantém o encaixe', () => {
    for (let n = 0; n < REPETICOES; n++) {
      const base = gerarSequencia(passos, 8);
      const indice = n % 8;
      const nova = trocarPasso(base, indice, passos);
      if (!nova) continue;
      nova.forEach((passo, i) => {
        if (i === indice) expect(passo.id).not.toBe(base[i].id);
        else expect(passo).toBe(base[i]);
      });
      esperarEncaixe(nova);
    }
  });

  it('avisa quando nenhum outro passo encaixa', () => {
    expect(trocarPasso([passos[5], passos[3]], 0, passos)).toBeNull();
  });

  it('para quando falta passo para a perna seguinte', () => {
    expect(gerarSequencia([passos[0]], 5)).toHaveLength(1);
    expect(gerarSequencia([passos[3]], 1)[0].id).toBe(4);
    expect(gerarSequencia([], 5)).toEqual([]);
  });

  it('vai e volta pelo link, ignorando o que não existe', () => {
    const base = gerarSequencia(passos, 6);
    expect(textoParaSequencia(sequenciaParaTexto(base), passos).sequencia).toEqual(base);
    expect(textoParaSequencia('1-999-x-4', passos)).toEqual({
      sequencia: [passos[0], passos[3]],
      faltaram: 1,
    });
    expect(textoParaSequencia(null, passos).sequencia).toEqual([]);
  });
});
