import { useState } from 'react';

export default function HomePage() {
  const [dados, setDados] = useState([]);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function buscarPassos() {
    setLoading(true);
    setErro('');
    try {
      const res = await fetch('/api/v1/passos');
      if (!res.ok) throw new Error('Falha na requisição');
      const data = await res.json();
      setDados(data.dados || []);
    } catch (e) {
      console.error(e);
      setErro('Erro ao buscar dados');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'sans-serif',
      }}
    >
      <h1>Consultar passos no banco</h1>
      <button
        onClick={buscarPassos}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: loading ? '#999' : '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Carregando...' : 'Buscar Passos'}
      </button>

      {erro && <p style={{ color: 'red' }}>{erro}</p>}

      {dados.length > 0 && (
        <ul style={{ marginTop: 20 }}>
          {dados.map((p) => (
            <li key={p.id}>
              {p.nome} — {p.descricao}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
