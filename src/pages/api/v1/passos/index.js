import database from '@/lib/db.js';

// Função para gerar sequência inteligente de passos
function gerarSequenciaInteligente(passos, tamanho = 10) {
  // Validação robusta dos parâmetros
  if (!passos || !Array.isArray(passos) || passos.length === 0) {
    return [];
  }

  // Separar passos por perna de início
  const passosDireita = passos.filter((p) => p.perna_inicio === 'direita');
  const passosEsquerda = passos.filter((p) => p.perna_inicio === 'esquerda');

  const sequencia = [];
  const usados = new Set();

  // Função para escolher passo aleatório não usado
  const escolherPassoAleatorio = (listaPassos) => {
    const naoUsados = listaPassos.filter((p) => !usados.has(p.id));
    if (naoUsados.length === 0) {
      // Se todos foram usados, resetar e escolher novamente
      usados.clear();
      return listaPassos[Math.floor(Math.random() * listaPassos.length)];
    }
    return naoUsados[Math.floor(Math.random() * naoUsados.length)];
  };

  // Gerar sequência alternando pernas
  for (let i = 0; i < tamanho; i++) {
    const usarPernaDireita = i % 2 === 0;
    const listaDisponivel = usarPernaDireita ? passosDireita : passosEsquerda;

    if (listaDisponivel.length > 0) {
      const passoEscolhido = escolherPassoAleatorio(listaDisponivel);
      sequencia.push(passoEscolhido);
      usados.add(passoEscolhido.id);
    }
  }

  return sequencia;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  try {
    // Obter parâmetros da query
    const { tamanho = '10', tipo = 'sequencia' } = req.query;
    const tamanhoSequencia = parseInt(tamanho, 10);

    // Validar tamanho
    if (tamanhoSequencia < 1 || tamanhoSequencia > 50) {
      return res.status(400).json({
        erro: 'Tamanho deve estar entre 1 e 50',
      });
    }

    const resultado = await database.query('SELECT * FROM passos ORDER BY id ASC;');

    // Validar resultado da query
    if (!resultado || !resultado.rows) {
      return res.status(500).json({ erro: 'Erro na consulta ao banco de dados' });
    }

    let dados;

    let totalPisadas = 0;

    if (tipo === 'sequencia') {
      // Retornar sequência inteligente
      dados = gerarSequenciaInteligente(resultado.rows, tamanhoSequencia);
      // Calcular total de pisadas da sequência
      totalPisadas = dados.reduce((total, passo) => total + (passo.total_pisadas || 0), 0);
    } else {
      // Retornar todos os passos (comportamento original)
      dados = resultado.rows || [];
      // Calcular total de pisadas de todos os passos
      totalPisadas = dados.reduce((total, passo) => total + (passo.total_pisadas || 0), 0);
    }

    return res.status(200).json({
      mensagem:
        tipo === 'sequencia'
          ? `Sequência inteligente de ${dados.length} passos gerada com sucesso!`
          : 'Consulta realizada com sucesso!',
      total: resultado.rowCount,
      sequencia_tamanho: dados.length,
      total_pisadas: totalPisadas,
      tipo_resposta: tipo,
      dados: dados,
    });
  } catch (erro) {
    console.error('Erro na API:', erro);
    return res.status(500).json({ erro: 'Erro ao consultar o banco de dados' });
  }
}
