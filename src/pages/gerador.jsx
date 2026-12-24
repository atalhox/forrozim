import { useState } from 'react';
import PlayerSequencia from '../components/PlayerSequencia.jsx';
import { slugDoPasso } from '../lib/slug.js';
import { listarVideos } from '../lib/videos.js';

export function getStaticProps() {
  return { props: { videos: listarVideos() } };
}

export default function HomePage({ videos = [] }) {
  const [sequencia, setSequencia] = useState([]);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [tamanho, setTamanho] = useState(2);
  const [infoSequencia, setInfoSequencia] = useState(null);
  const [geracao, setGeracao] = useState(0);
  const temVideo = sequencia.some((passo) => videos.includes(slugDoPasso(passo.nome)));

  async function gerarSequencia() {
    setLoading(true);
    setErro('');
    try {
      const res = await fetch(`/api/v1/passos?tamanho=${tamanho}&tipo=sequencia`);
      if (!res.ok) throw new Error('Falha na requisição');
      const data = await res.json();
      setSequencia(data.dados || []);
      setGeracao((atual) => atual + 1);
      setInfoSequencia({
        total: data.total,
        sequencia_tamanho: data.sequencia_tamanho,
        total_pisadas: data.total_pisadas,
        mensagem: data.mensagem,
      });
    } catch (e) {
      console.error(e);
      setErro('Erro ao gerar sequência de passos');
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
        minHeight: '100vh',
        fontFamily: 'sans-serif',
        padding: '20px',
        backgroundColor: '#f5f5f5',
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          maxWidth: '600px',
          width: '100%',
        }}
      >
        <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
          Gerador de sequência de passos de forró
        </h1>

        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <label
            htmlFor="tamanho-sequencia"
            style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}
          >
            Tamanho da sequência:
          </label>
          <input
            id="tamanho-sequencia"
            type="number"
            value={tamanho}
            min={1}
            max={50}
            onChange={({ target: { value } }) => {
              setTamanho(value === '' ? '' : parseInt(value, 10));
            }}
            onBlur={() => {
              if (tamanho === '' || isNaN(tamanho)) setTamanho(10);
            }}
            style={{
              padding: '8px 12px',
              border: '2px solid #ddd',
              borderRadius: '5px',
              fontSize: '16px',
              width: '80px',
              textAlign: 'center',
            }}
          />
          <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>(Máximo: 50 passos)</p>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <button
            onClick={gerarSequencia}
            disabled={loading}
            style={{
              padding: '12px 24px',
              backgroundColor: loading ? '#999' : '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              transition: 'background-color 0.3s',
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.backgroundColor = '#c0392b';
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.backgroundColor = '#e74c3c';
            }}
          >
            {loading ? 'Gerando...' : 'Gerar Sequência de Forró'}
          </button>
        </div>

        {erro && (
          <div
            style={{
              color: 'red',
              textAlign: 'center',
              padding: '10px',
              backgroundColor: '#ffe6e6',
              borderRadius: '5px',
              marginBottom: '20px',
            }}
          >
            {erro}
          </div>
        )}

        {infoSequencia && (
          <div
            style={{
              backgroundColor: '#e8f5e8',
              padding: '15px',
              borderRadius: '5px',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: '0', fontWeight: 'bold', color: '#2d5a2d' }}>
              {infoSequencia.mensagem}
            </p>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#4a7c4a' }}>
              Total de passos disponíveis: {infoSequencia.total}
            </p>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#4a7c4a' }}>
              🦶 Total de pisadas na sequência: <strong>{infoSequencia.total_pisadas}</strong>
            </p>
          </div>
        )}

        {sequencia.length > 0 && (
          <div>
            <h3 style={{ textAlign: 'center', color: '#333', marginBottom: '20px' }}>
              Sua sequência de passos:
            </h3>
            {temVideo && <PlayerSequencia key={geracao} sequencia={sequencia} videos={videos} />}
            <div style={{ display: 'grid', gap: '10px' }}>
              {sequencia.map((passo, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 15px',
                    backgroundColor: index % 2 === 0 ? '#f8f9fa' : '#fff',
                    border: '1px solid #e9ecef',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${passo.perna_inicio === 'direita' ? '#e74c3c' : '#3498db'}`,
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 'bold', color: '#333' }}>
                      {index + 1}. {passo.nome}
                    </span>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                      🦶 {passo.total_pisadas} pisadas
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: passo.perna_inicio === 'direita' ? '#e74c3c' : '#3498db',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                      }}
                    >
                      {passo.perna_inicio === 'direita' ? 'Direita' : 'Esquerda'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
