import database from '@/lib/db.js';

const TIPOS_VALIDOS = ['sequencia', 'todos'];

function gerarSequenciaInteligente(passos, tamanho = 10) {
  if (!passos || !Array.isArray(passos) || passos.length === 0) {
    return [];
  }

  const passosDireita = passos.filter((p) => p.perna_inicio === 'direita');
  const passosEsquerda = passos.filter((p) => p.perna_inicio === 'esquerda');

  const sequencia = [];
  const usados = new Set();

  const escolherPassoAleatorio = (listaPassos) => {
    const naoUsados = listaPassos.filter((p) => !usados.has(p.id));
    if (naoUsados.length === 0) {
      usados.clear();
      return listaPassos[Math.floor(Math.random() * listaPassos.length)];
    }
    return naoUsados[Math.floor(Math.random() * naoUsados.length)];
  };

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
    const { tamanho = '10', tipo = 'sequencia' } = req.query;

    if (!TIPOS_VALIDOS.includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo deve ser "sequencia" ou "todos"' });
    }

    const tamanhoSequencia = /^\d+$/.test(tamanho) ? Number(tamanho) : NaN;

    if (Number.isNaN(tamanhoSequencia) || tamanhoSequencia < 1 || tamanhoSequencia > 50) {
      return res.status(400).json({
        erro: 'Tamanho deve estar entre 1 e 50',
      });
    }

    const resultado = await database.query('SELECT * FROM passos ORDER BY id ASC;');

    if (!resultado || !resultado.rows) {
      return res.status(500).json({ erro: 'Erro na consulta ao banco de dados' });
    }

    let dados;

    let totalPisadas = 0;

    if (tipo === 'sequencia') {
      dados = gerarSequenciaInteligente(resultado.rows, tamanhoSequencia);
      totalPisadas = dados.reduce((total, passo) => total + (passo.total_pisadas || 0), 0);
    } else {
      dados = resultado.rows || [];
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
