export const CONTAGEM = 4;
export const RITMO_MINIMO = 40;
export const RITMO_MAXIMO = 240;
export const RITMO_INICIAL = 100;
export const RITMO_INTERVALO = 10;

const SEGUNDOS_DE_AVISO = 1.5;

export function totalDePisadas(sequencia) {
  return sequencia.reduce((total, passo) => total + passo.total_pisadas, 0);
}

// Em que passo e em que pisada dele (a partir de 1) cai a pisada n da sequência (a partir de 0)
export function posicaoNaPisada(sequencia, n) {
  let inicio = 0;
  for (let indice = 0; indice < sequencia.length; indice++) {
    const { total_pisadas: pisadas } = sequencia[indice];
    if (n < inicio + pisadas) return { indice, pisada: n - inicio + 1, inicio };
    inicio += pisadas;
  }
  return null;
}

// Pisada do passo atual em que a voz fala o próximo: com tempo de ouvir, mesmo em ritmo rápido
export function pisadaDoAviso(passo, ritmo) {
  const antecedencia = Math.max(2, Math.ceil((SEGUNDOS_DE_AVISO * ritmo) / 60));
  return Math.max(1, passo.total_pisadas - antecedencia + 1);
}
