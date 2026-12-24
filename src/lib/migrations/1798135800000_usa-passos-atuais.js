export const shorthands = undefined;

const PERNAS = ['Direita', 'Esquerda'];
const NOMES_ANTIGOS = [
  'Basicão',
  'Balancinho',
  'Caminhada',
  'Pézinho',
  'Trenzinho',
  'Balanço Lateral',
  'Joelho',
  'Calcanhar',
  'Balanço Frontal',
  'Ponta',
  'Trança',
  'Pé Cruzado',
  'Balanço Circular',
  'Meio Pé',
  'Balanço Traseiro',
  'Giro',
  'Volta',
  'Balanço Duplo',
  'Sequência',
  'Combo',
].flatMap((nome) => PERNAS.map((perna) => `${nome} ${perna}`));

const PASSOS = [
  ['Giro do conduzido', 'esquerda', 3],
  ['Giro do condutor', 'direita', 3],
  ['Caminhada', 'esquerda', 3],
  ['Facão', 'esquerda', 6],
  ['Chicote', 'esquerda', 5],
  ['Manivela', 'direita', 5],
  ['Manivela Dark-side', 'esquerda', 5],
  ['Costas com costas', 'esquerda', 9],
  ['Panamericano', 'direita', 5],
  ['Giro junto', 'esquerda', 3],
  ['Chuveirinho', 'esquerda', 3],
];

// Troca os passos de exemplo pelos passos atuais. Onde os passos atuais já existem
// (como no banco publicado), nada é duplicado nem alterado.
export const up = (pgm) => {
  const antigos = NOMES_ANTIGOS.map((nome) => `'${nome}'`).join(', ');
  pgm.sql(`DELETE FROM passos WHERE nome IN (${antigos})`);

  for (const [nome, perna, pisadas] of PASSOS) {
    pgm.sql(`
      INSERT INTO passos (nome, perna_inicio, total_pisadas)
      SELECT '${nome}', '${perna}', ${pisadas}
      WHERE NOT EXISTS (SELECT 1 FROM passos WHERE nome = '${nome}')
    `);
  }
};

// Sem reversão: não há como saber quais passos já existiam antes desta migration.
export const down = false;
