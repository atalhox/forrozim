/** @jest-environment node */
import { describe, it, expect } from '@jest/globals';
import { pisadaDoAviso, posicaoNaPisada, totalDePisadas } from '../src/lib/pratica.js';

const sequencia = [{ total_pisadas: 5 }, { total_pisadas: 3 }, { total_pisadas: 6 }];

describe('prática', () => {
  it('localiza passo e pisada, inclusive nas viradas', () => {
    expect(totalDePisadas(sequencia)).toBe(14);
    expect(posicaoNaPisada(sequencia, 0)).toEqual({ indice: 0, pisada: 1, inicio: 0 });
    expect(posicaoNaPisada(sequencia, 4)).toEqual({ indice: 0, pisada: 5, inicio: 0 });
    expect(posicaoNaPisada(sequencia, 5)).toEqual({ indice: 1, pisada: 1, inicio: 5 });
    expect(posicaoNaPisada(sequencia, 13)).toEqual({ indice: 2, pisada: 6, inicio: 8 });
    expect(posicaoNaPisada(sequencia, 14)).toBeNull();
  });

  it('avisa o próximo passo mais cedo quanto mais rápido o ritmo', () => {
    expect(pisadaDoAviso({ total_pisadas: 9 }, 60)).toBe(8);
    expect(pisadaDoAviso({ total_pisadas: 9 }, 120)).toBe(7);
    expect(pisadaDoAviso({ total_pisadas: 3 }, 240)).toBe(1);
  });
});
