import { useEffect, useRef, useState } from 'react';
import { slugDoPasso } from '../lib/slug.js';

const TEMPO_SEM_VIDEO_MS = 2500;
const VELOCIDADES = [0.5, 0.75, 1];

const estiloBotao = {
  minHeight: '44px',
  padding: '8px 16px',
  border: '2px solid #1b1f5e',
  borderRadius: '22px',
  backgroundColor: 'white',
  color: '#1b1f5e',
  fontSize: '16px',
  cursor: 'pointer',
};

export default function PlayerSequencia({ sequencia, videos }) {
  const [indice, setIndice] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [velocidade, setVelocidade] = useState(1);
  const [comErro, setComErro] = useState([]);
  const videoRef = useRef(null);

  const urlDoVideo = (passo) => {
    if (!passo) return null;
    const slug = slugDoPasso(passo.nome);
    return videos.includes(slug) && !comErro.includes(slug) ? `/videos/${slug}.mp4` : null;
  };

  const passo = sequencia[indice];
  const url = urlDoVideo(passo);
  const proximaUrl = urlDoVideo(sequencia[indice + 1]);
  const ultimo = indice === sequencia.length - 1;

  function avancar() {
    if (ultimo) setTocando(false);
    else setIndice(indice + 1);
  }

  function alternarReproducao() {
    const terminou = ultimo && (!url || videoRef.current?.ended);
    if (!tocando && terminou) setIndice(0);
    setTocando(!tocando);
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!url || !video) return;
    video.defaultPlaybackRate = velocidade;
    video.playbackRate = velocidade;
  }, [url, velocidade]);

  useEffect(() => {
    const video = videoRef.current;
    if (!url || !video) return;
    if (!tocando) {
      video.pause();
      return;
    }
    video.play()?.catch((erro) => {
      // O navegador bloqueou a reprodução (ex.: modo de economia de energia)
      if (erro.name === 'NotAllowedError') setTocando(false);
    });
  }, [indice, url, tocando]);

  useEffect(() => {
    if (!tocando || url) return;
    const espera = setTimeout(() => {
      if (ultimo) setTocando(false);
      else setIndice(indice + 1);
    }, TEMPO_SEM_VIDEO_MS);
    return () => clearTimeout(espera);
  }, [indice, url, tocando, ultimo]);

  return (
    <section aria-label="Vídeo da sequência" style={{ marginBottom: '20px' }}>
      <div
        style={{
          position: 'relative',
          aspectRatio: '4 / 3',
          backgroundColor: '#222',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        {url ? (
          <video
            ref={videoRef}
            data-testid="video-passo"
            src={url}
            muted
            playsInline
            preload="auto"
            aria-label={`Demonstração do passo ${passo.nome}`}
            onEnded={avancar}
            onError={() => setComErro([...comErro, slugDoPasso(passo.nome)])}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
          <p
            style={{
              position: 'absolute',
              inset: 0,
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            Vídeo ainda não disponível
          </p>
        )}
        {proximaUrl && proximaUrl !== url && (
          <video src={proximaUrl} muted preload="auto" hidden aria-hidden="true" />
        )}
      </div>

      <p style={{ textAlign: 'center', color: '#1b1f5e', margin: '12px 0' }}>
        <strong>{passo.nome}</strong> ({indice + 1} de {sequencia.length})
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        <button
          style={{ ...estiloBotao, opacity: indice === 0 ? 0.5 : 1 }}
          disabled={indice === 0}
          onClick={() => setIndice(indice - 1)}
        >
          Anterior
        </button>
        <button
          style={{ ...estiloBotao, backgroundColor: '#1b1f5e', color: 'white', border: 'none' }}
          onClick={alternarReproducao}
        >
          {tocando ? 'Pausar' : 'Tocar sequência'}
        </button>
        <button
          style={{ ...estiloBotao, opacity: ultimo ? 0.5 : 1 }}
          disabled={ultimo}
          onClick={() => setIndice(indice + 1)}
        >
          Próximo
        </button>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1b1f5e' }}>
          Velocidade
          <select
            value={velocidade}
            onChange={({ target }) => setVelocidade(Number(target.value))}
            style={{ ...estiloBotao, padding: '8px' }}
          >
            {VELOCIDADES.map((v) => (
              <option key={v} value={v}>
                {String(v).replace('.', ',')}x
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
