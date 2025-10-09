export const shorthands = undefined;

export const up = (pgm) => {
  pgm.createTable('passos', {
    id: 'id',
    nome: {
      type: 'varchar(100)',
      notNull: true,
    },
    perna_inicio: {
      type: 'varchar(10)',
      notNull: true,
      check: "perna_inicio IN ('esquerda', 'direita')",
    },
    total_pisadas: {
      type: 'integer',
      notNull: true,
      default: 3,
    },
    created_at: {
      type: 'timestamp',
      default: pgm.func('NOW()'),
    },
  });

  pgm.createIndex('passos', 'perna_inicio');
};

export const down = (pgm) => {
  pgm.dropTable('passos');
};
