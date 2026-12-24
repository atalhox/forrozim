import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import estilos from './Praticar.module.css';
import { slugDoPasso } from '../lib/slug.js';
import { guardarPreferencia, lerPreferencia } from '../lib/preferencias.js';
import { useTelaAcesa } from '../lib/telaAcesa.js';
import { useVoz } from '../lib/voz.js';
import {
  CONTAGEM,
  RITMO_INICIAL,
  RITMO_INTERVALO,
  RITMO_MAXIMO,
  RITMO_MINIMO,
  pisadaDoAviso,
  posicaoNaPisada,
  totalDePisadas,
} from '../lib/pratica.js';

function lerRitmo() {
  const ritmo = lerPreferencia('ritmo', RITMO_INICIAL);
  return ritmo >= RITMO_MINIMO && ritmo <= RITMO_MAXIMO ? ritmo : RITMO_INICIAL;
}

// O nome ocupa a largura da tela: mede a maior palavra e calcula a letra que a faz caber
function NomeDoPasso({ nome }) {
  const ref = useRef(null);
  const palavras = nome.split(' ');

  useLayoutEffect(() => {
    const titulo = ref.current;
    const ajustar = () => {
      const letra = parseFloat(getComputedStyle(titulo).fontSize);
      const maior = Math.max(...[...titulo.children].map((palavra) => palavra.offsetWidth));
      if (!letra || !maior) return;
      titulo.style.setProperty('--cabe', `${(letra * titulo.clientWidth) / maior}px`);
    };
    ajustar();
    window.addEventListener('resize', ajustar);
    return () => window.removeEventListener('resize', ajustar);
  }, [nome]);

  return (
    <h1 key={nome} ref={ref} className={estilos.nome} style={{ '--palavras': palavras.length }}>
      {palavras.map((palavra, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span>{palavra}</span>
        </Fragment>
      ))}
    </h1>
  );
}

export default function Praticar({ sequencia, videos = [], onSair, onMontarOutra }) {
  // `base` é a pisada em que a contagem termina; `n` vai de -CONTAGEM em diante a partir dela
  const [{ base, n }, setTempo] = useState({ base: 0, n: -CONTAGEM });
  const [pausado, setPausado] = useState(false);
  const [ritmo, setRitmo] = useState(lerRitmo);
  const [comVoz, setComVoz] = useState(() => lerPreferencia('voz', true));
  const { temVoz, falar, calar } = useVoz();
  const focoRef = useRef(null);

  const contando = n < 0;
  const fim = base + n >= totalDePisadas(sequencia);
  const tocando = !pausado && !fim;
  const { indice, pisada, inicio } = fim
    ? { indice: sequencia.length - 1 }
    : posicaoNaPisada(sequencia, contando ? base : base + n);
  const passo = sequencia[indice];
  const proximo = sequencia[indice + 1];
  const direita = passo.perna_inicio === 'direita';

  const pausar = useCallback(() => {
    setPausado(true);
    calar();
  }, [calar]);

  useTelaAcesa(tocando);

  // Cada pisada é marcada a partir da anterior prevista, para o ritmo não atrasar aos poucos
  useEffect(() => {
    if (!tocando) return;
    let previsto = performance.now();
    let espera;
    const marcar = () => {
      previsto += 60000 / ritmo;
      espera = setTimeout(() => {
        setTempo((tempo) => ({ ...tempo, n: tempo.n + 1 }));
        marcar();
      }, previsto - performance.now());
    };
    marcar();
    return () => clearTimeout(espera);
  }, [tocando, ritmo]);

  useEffect(() => {
    if (!comVoz || pausado) return;
    if (fim) falar('Fim');
    else if (n === -CONTAGEM) falar(passo.nome);
    else if (!contando && proximo && pisada === pisadaDoAviso(passo, ritmo)) falar(proximo.nome);
  }, [comVoz, pausado, fim, n, contando, passo, proximo, pisada, ritmo, falar]);

  useEffect(() => {
    const aoEsconder = () => {
      if (document.hidden) pausar();
    };
    document.addEventListener('visibilitychange', aoEsconder);
    return () => document.removeEventListener('visibilitychange', aoEsconder);
  }, [pausar]);

  useEffect(() => {
    focoRef.current?.focus();
  }, [pausado, fim]);

  function continuar() {
    setTempo({ base: inicio, n: -CONTAGEM });
    setPausado(false);
  }

  function recomecar() {
    setTempo({ base: 0, n: -CONTAGEM });
    setPausado(false);
  }

  function mudarRitmo(diferenca) {
    const novo = ritmo + diferenca;
    if (novo < RITMO_MINIMO || novo > RITMO_MAXIMO) return;
    setRitmo(novo);
    guardarPreferencia('ritmo', novo);
  }

  function alternarVoz() {
    setComVoz(!comVoz);
    guardarPreferencia('voz', !comVoz);
  }

  if (fim) {
    return (
      <main className={`${estilos.painel} ${estilos.fim}`}>
        <h1 className={estilos.titulo}>Fim</h1>
        <p className={estilos.resumo}>
          {sequencia.length} {sequencia.length === 1 ? 'passo' : 'passos'},{' '}
          {totalDePisadas(sequencia)} pisadas.
        </p>
        <div className={estilos.acoes}>
          <button ref={focoRef} className={estilos.principal} onClick={recomecar}>
            Repetir
          </button>
          <button className={estilos.secundario} onClick={onMontarOutra}>
            Praticar outra
          </button>
          <button className={estilos.secundario} onClick={onSair}>
            Sair
          </button>
        </div>
      </main>
    );
  }

  if (pausado) {
    const slug = slugDoPasso(passo.nome);
    return (
      <main className={estilos.painel}>
        <h1 className={estilos.titulo}>Pausa</h1>
        <p className={estilos.resumo}>
          {passo.nome}, passo {indice + 1} de {sequencia.length}
        </p>
        {videos.includes(slug) && (
          <video
            className={estilos.video}
            src={`/videos/${slug}.mp4`}
            aria-label={`Demonstração do passo ${passo.nome}`}
            controls
            muted
            playsInline
            preload="metadata"
          />
        )}
        <div className={estilos.ajuste}>
          <span>Ritmo</span>
          <span className={estilos.ritmo}>
            <button
              className={estilos.redondo}
              aria-label="Mais devagar"
              aria-disabled={ritmo <= RITMO_MINIMO}
              onClick={() => mudarRitmo(-RITMO_INTERVALO)}
            >
              −
            </button>
            <output>
              <strong>{ritmo}</strong> <span>pisadas por minuto</span>
            </output>
            <button
              className={estilos.redondo}
              aria-label="Mais rápido"
              aria-disabled={ritmo >= RITMO_MAXIMO}
              onClick={() => mudarRitmo(RITMO_INTERVALO)}
            >
              +
            </button>
          </span>
        </div>
        {temVoz && (
          <label className={estilos.ajuste}>
            Falar o próximo passo
            <input
              className={estilos.chave}
              type="checkbox"
              role="switch"
              checked={comVoz}
              onChange={alternarVoz}
            />
          </label>
        )}
        <div className={estilos.acoes}>
          <button ref={focoRef} className={estilos.principal} onClick={continuar}>
            Continuar
          </button>
          <button className={estilos.secundario} onClick={recomecar}>
            Repetir do começo
          </button>
          <button className={estilos.secundario} onClick={onSair}>
            Sair
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={`${estilos.palco} ${direita ? estilos.direita : estilos.esquerda}`}>
      <div className={estilos.arcos} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <button ref={focoRef} className={estilos.toque} aria-label="Pausar" onClick={pausar} />
      <div className={estilos.andamento}>
        <span>
          {indice + 1} de {sequencia.length}
        </span>
        <span>Toque para pausar</span>
      </div>
      <p className={estilos.perna}>Perna {passo.perna_inicio}</p>
      <NomeDoPasso nome={passo.nome} />
      <p className={estilos.depois}>
        {proximo ? (
          <>
            Depois <strong>{proximo.nome}</strong>
          </>
        ) : (
          'Último passo'
        )}
      </p>
      <p className={estilos.contador}>
        <strong>{contando ? -n : pisada}</strong>
        <span>{contando ? 'para começar' : `de ${passo.total_pisadas} pisadas`}</span>
      </p>
    </main>
  );
}
