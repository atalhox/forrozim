export const TAMANHO_MINIMO = 1;
export const TAMANHO_MAXIMO = 50;

const outraPerna = (perna) => (perna === 'direita' ? 'esquerda' : 'direita');
const ehPar = (passo) => passo.total_pisadas % 2 === 0;

// Número ímpar de pisadas troca a perna que começa o passo seguinte; par mantém.
export function proximaPerna(passo) {
  return ehPar(passo) ? passo.perna_inicio : outraPerna(passo.perna_inicio);
}

function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

// Um passo só volta quando os outros da mesma perna já saíram
function escolherProximo(opcoes, sequencia) {
  const usados = new Set();
  const ids = new Set(opcoes.map((passo) => passo.id));

  for (const passo of sequencia) {
    if (ids.has(passo.id)) usados.add(passo.id);
    if (usados.size === ids.size) usados.clear();
  }

  // O último passo dado com esta perna: evita Manivela, Chicote, Manivela
  const anterior = sequencia.findLast((passo) => ids.has(passo.id))?.id;
  const ineditos = opcoes.filter((passo) => !usados.has(passo.id) && passo.id !== anterior);
  const diferentes = opcoes.filter((passo) => passo.id !== anterior);

  return sortear([ineditos, diferentes, opcoes].find((lista) => lista.length > 0));
}

// Corta ou completa uma sequência existente, sem mexer nos passos que ficam
export function ajustarTamanho(atual, passos, tamanho) {
  const sequencia = atual.slice(0, tamanho);

  while (sequencia.length < tamanho) {
    const ultimo = sequencia.at(-1);
    let perna = ultimo ? proximaPerna(ultimo) : 'direita';
    if (!ultimo && !passos.some((passo) => passo.perna_inicio === perna)) perna = outraPerna(perna);

    const opcoes = passos.filter((passo) => passo.perna_inicio === perna);
    if (opcoes.length === 0) break;
    sequencia.push(escolherProximo(opcoes, sequencia));
  }

  return sequencia;
}

export function gerarSequencia(passos, tamanho) {
  return ajustarTamanho([], passos, tamanho);
}

// Troca um passo por outro que não obrigue a mudar o restante.
// Retorna null quando nenhum outro passo encaixa.
export function trocarPasso(sequencia, indice, passos) {
  const atual = sequencia[indice];
  const ultimo = indice === sequencia.length - 1;
  const opcoes = passos.filter(
    (passo) =>
      passo.id !== atual.id &&
      passo.perna_inicio === atual.perna_inicio &&
      (ultimo || ehPar(passo) === ehPar(atual)),
  );
  if (opcoes.length === 0) return null;

  const naSequencia = new Set(sequencia.map((passo) => passo.id));
  const vizinhos = [sequencia[indice - 1]?.id, sequencia[indice + 1]?.id];
  const novo = sortear(
    [
      opcoes.filter((passo) => !naSequencia.has(passo.id)),
      opcoes.filter((passo) => !vizinhos.includes(passo.id)),
      opcoes,
    ].find((lista) => lista.length > 0),
  );

  return sequencia.map((passo, i) => (i === indice ? novo : passo));
}

export function sequenciaParaTexto(sequencia) {
  return sequencia.map((passo) => passo.id).join('-');
}

export function textoParaSequencia(texto, passos) {
  const ids = (texto || '')
    .split('-')
    .filter((id) => /^\d+$/.test(id))
    .map(Number)
    .slice(0, TAMANHO_MAXIMO);
  const sequencia = ids.map((id) => passos.find((passo) => passo.id === id)).filter(Boolean);

  return { sequencia, faltaram: ids.length - sequencia.length };
}
