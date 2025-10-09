import database from '@/lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  try {
    const resultado = await database.query('SELECT * FROM passos ORDER BY id ASC;');

    return res.status(200).json({
      mensagem: 'Consulta realizada com sucesso!',
      total: resultado.rowCount,
      dados: resultado.rows,
    });
  } catch (erro) {
    console.error('Erro na API:', erro);
    return res.status(500).json({ erro: 'Erro ao consultar o banco de dados' });
  }
}
