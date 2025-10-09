// src/pages/api/teste.js
export default function handler(req, res) {
  return res.status(200).json({
    variavel: process.env.DATABASE_URL || 'Não encontrada',
  });
}
