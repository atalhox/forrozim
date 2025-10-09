export const shorthands = undefined;

export const up = (pgm) => {
  const passosForro = [
    // Passos iniciando com perna direita
    { nome: 'Basicão Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Balancinho Direita', perna_inicio: 'direita', total_pisadas: 5 },
    { nome: 'Caminhada Direita', perna_inicio: 'direita', total_pisadas: 7 },
    { nome: 'Pézinho Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Trenzinho Direita', perna_inicio: 'direita', total_pisadas: 5 },
    { nome: 'Balanço Lateral Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Joelho Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Calcanhar Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Balanço Frontal Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Ponta Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Trança Direita', perna_inicio: 'direita', total_pisadas: 7 },
    { nome: 'Pé Cruzado Direita', perna_inicio: 'direita', total_pisadas: 5 },
    { nome: 'Balanço Circular Direita', perna_inicio: 'direita', total_pisadas: 5 },
    { nome: 'Meio Pé Direita', perna_inicio: 'direita', total_pisadas: 3 },
    { nome: 'Balanço Traseiro Direita', perna_inicio: 'direita', total_pisadas: 3 },

    // Passos iniciando com perna esquerda
    { nome: 'Basicão Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Balancinho Esquerda', perna_inicio: 'esquerda', total_pisadas: 5 },
    { nome: 'Caminhada Esquerda', perna_inicio: 'esquerda', total_pisadas: 7 },
    { nome: 'Pézinho Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Trenzinho Esquerda', perna_inicio: 'esquerda', total_pisadas: 5 },
    { nome: 'Balanço Lateral Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Joelho Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Calcanhar Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Balanço Frontal Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Ponta Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Trança Esquerda', perna_inicio: 'esquerda', total_pisadas: 7 },
    { nome: 'Pé Cruzado Esquerda', perna_inicio: 'esquerda', total_pisadas: 5 },
    { nome: 'Balanço Circular Esquerda', perna_inicio: 'esquerda', total_pisadas: 5 },
    { nome: 'Meio Pé Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },
    { nome: 'Balanço Traseiro Esquerda', perna_inicio: 'esquerda', total_pisadas: 3 },

    // Passos mais avançados iniciando com perna direita
    { nome: 'Giro Direita', perna_inicio: 'direita', total_pisadas: 7 },
    { nome: 'Volta Direita', perna_inicio: 'direita', total_pisadas: 11 },
    { nome: 'Balanço Duplo Direita', perna_inicio: 'direita', total_pisadas: 7 },
    { nome: 'Sequência Direita', perna_inicio: 'direita', total_pisadas: 15 },
    { nome: 'Combo Direita', perna_inicio: 'direita', total_pisadas: 19 },

    // Passos mais avançados iniciando com perna esquerda
    { nome: 'Giro Esquerda', perna_inicio: 'esquerda', total_pisadas: 7 },
    { nome: 'Volta Esquerda', perna_inicio: 'esquerda', total_pisadas: 11 },
    { nome: 'Balanço Duplo Esquerda', perna_inicio: 'esquerda', total_pisadas: 7 },
    { nome: 'Sequência Esquerda', perna_inicio: 'esquerda', total_pisadas: 15 },
    { nome: 'Combo Esquerda', perna_inicio: 'esquerda', total_pisadas: 19 },
  ];

  // Inserir todos os passos
  for (const passo of passosForro) {
    pgm.sql(`
      INSERT INTO passos (nome, perna_inicio, total_pisadas)
      VALUES ('${passo.nome}', '${passo.perna_inicio}', ${passo.total_pisadas})
    `);
  }
};

export const down = (pgm) => {
  // Remover todos os dados inseridos por esta migration
  pgm.sql("DELETE FROM passos WHERE nome LIKE '%Direita' OR nome LIKE '%Esquerda'");
};
