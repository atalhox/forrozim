import database from '@/lib/db.js';
import { gerarSequencia } from '@/lib/sequencia.js';

const TIPOS_VALIDOS = ['sequencia', 'todos'];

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
      dados = gerarSequencia(resultado.rows, tamanhoSequencia);
      totalPisadas = dados.reduce((total, passo) => total + (passo.total_pisadas || 0), 0);
    } else {
      dados = resultado.rows || [];
      totalPisadas = dados.reduce((total, passo) => total + (passo.total_pisadas || 0), 0);
    }

    return res.status(200).json({
      mensagem:
        tipo === 'sequencia'
          ? `Sequência de ${dados.length} passos gerada com sucesso!`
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
