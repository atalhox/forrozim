import { flushSync } from 'react-dom';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import PlayerSequencia from './PlayerSequencia.jsx';
import Praticar from './Praticar.jsx';
import estilos from './TelaSequencia.module.css';
import { guardarPreferencia, lerPreferencia } from '../lib/preferencias.js';
import { slugDoPasso } from '../lib/slug.js';
import {
  TAMANHO_MAXIMO,
  TAMANHO_MINIMO,
  ajustarTamanho,
  gerarSequencia,
  sequenciaParaTexto,
  textoParaSequencia,
  trocarPasso,
} from '../lib/sequencia.js';

const TAMANHO_INICIAL = 6;

function lerTamanho() {
  const tamanho = lerPreferencia('tamanho', TAMANHO_INICIAL);
  const valido =
    Number.isInteger(tamanho) && tamanho >= TAMANHO_MINIMO && tamanho <= TAMANHO_MAXIMO;
  return valido ? tamanho : TAMANHO_INICIAL;
}

// O endereço acompanha a sequência: recarregar ou enviar o link traz a mesma
function atualizarEndereco(sequencia) {
  const url = new URL(window.location.href);
  url.searchParams.set('s', sequenciaParaTexto(sequencia));
  window.history.replaceState(window.history.state, '', url);
}

// Quebra linha só entre palavras, nunca no hífen de "Dark-side"
function Nome({ texto }) {
  return texto.split(' ').map((palavra, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={estilos.palavra}>{palavra}</span>
    </Fragment>
  ));
}

export default function TelaSequencia({ videos = [] }) {
  const [passos, setPassos] = useState([]);
  const [sequencia, setSequencia] = useState([]);
  const [situacao, setSituacao] = useState('carregando');
  const [aviso, setAviso] = useState(null);
  const [praticando, setPraticando] = useState(false);
  const praticarRef = useRef(null);

  const mostrar = useCallback((nova) => {
    setSequencia(nova);
    atualizarEndereco(nova);
  }, []);

  const carregar = useCallback(async () => {
    setSituacao('carregando');
    try {
      const resposta = await fetch('/api/v1/passos?tipo=todos');
      if (!resposta.ok) throw new Error('Falha na requisição');
      const { dados } = await resposta.json();
      if (!dados?.length) throw new Error('Nenhum passo cadastrado');

      const doLink = textoParaSequencia(
        new URLSearchParams(window.location.search).get('s'),
        dados,
      );
      setPassos(dados);
      mostrar(doLink.sequencia.length ? doLink.sequencia : gerarSequencia(dados, lerTamanho()));
      if (doLink.faltaram > 0) {
        setAviso({ texto: 'Alguns passos deste link não existem mais e ficaram de fora.' });
      }
      setSituacao('pronta');
    } catch (erro) {
      console.error(erro);
      setSituacao('falha');
    }
  }, [mostrar]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function mudarTamanho(diferenca) {
    const tamanho = sequencia.length + diferenca;
    if (situacao !== 'pronta' || tamanho < TAMANHO_MINIMO || tamanho > TAMANHO_MAXIMO) return;
    const nova = ajustarTamanho(sequencia, passos, tamanho);
    guardarPreferencia('tamanho', nova.length);
    setAviso(null);
    mostrar(nova);
  }

  function trocar(indice) {
    const nova = trocarPasso(sequencia, indice, passos);
    if (!nova) {
      setAviso({ texto: `Nenhum outro passo encaixa no lugar de ${sequencia[indice].nome}.` });
      return;
    }
    setAviso({ texto: `${sequencia[indice].nome} deu lugar a ${nova[indice].nome}.` });
    mostrar(nova);
  }

  function montarOutra() {
    setAviso({ texto: 'Sequência nova.', anterior: sequencia });
    mostrar(gerarSequencia(passos, sequencia.length));
  }

  function praticar() {
    setAviso(null);
    setPraticando(true);
    window.scrollTo(0, 0);
  }

  function praticarOutra() {
    mostrar(gerarSequencia(passos, sequencia.length));
  }

  function sairDaPratica() {
    // Desenha a lista antes de devolver o foco ao botão que abriu a prática
    flushSync(() => setPraticando(false));
    praticarRef.current?.focus();
  }

  function desfazer() {
    mostrar(aviso.anterior);
    setAviso({ texto: 'A sequência anterior voltou.' });
  }

  async function enviar() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Sequência no ForroZim', url });
        return;
      } catch (erro) {
        if (erro.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso({ texto: 'Link copiado.' });
    } catch {
      setAviso({ texto: `Copie este link: ${url}` });
    }
  }

  const pronta = situacao === 'pronta';
  const tamanho = sequencia.length;
  const temRepetido = new Set(sequencia.map((passo) => passo.id)).size < tamanho;
  const temVideo = sequencia.some((passo) => videos.includes(slugDoPasso(passo.nome)));

  if (praticando) {
    return (
      <Praticar
        key={sequenciaParaTexto(sequencia)}
        sequencia={sequencia}
        videos={videos}
        onSair={sairDaPratica}
        onMontarOutra={praticarOutra}
      />
    );
  }

  return (
    <div className={estilos.tela}>
      <header className={estilos.topo}>
        <svg className={estilos.arcos} viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="160" cy="160" r="160" fill="var(--rosa)" />
          <circle cx="160" cy="160" r="122" fill="var(--branco)" />
          <circle cx="160" cy="160" r="84" fill="var(--marinho)" />
          <circle cx="160" cy="160" r="46" fill="var(--amarelo)" />
        </svg>
        <h1 className={estilos.marca} aria-label="ForroZim">
          <span>Forro</span>
          <span>Zim</span>
        </h1>
        <div className={estilos.quantidade}>
          <button
            className={estilos.redondo}
            aria-label="Tirar um passo"
            aria-disabled={!pronta || tamanho <= TAMANHO_MINIMO}
            onClick={() => mudarTamanho(-1)}
          >
            −
          </button>
          <output>{pronta ? `${tamanho} ${tamanho === 1 ? 'passo' : 'passos'}` : ''}</output>
          <button
            className={estilos.redondo}
            aria-label="Acrescentar um passo"
            aria-disabled={!pronta || tamanho >= TAMANHO_MAXIMO}
            onClick={() => mudarTamanho(1)}
          >
            +
          </button>
        </div>
      </header>

      <main className={estilos.conteudo}>
        {situacao === 'carregando' && <p className={estilos.dica}>Carregando os passos…</p>}

        {situacao === 'falha' && (
          <div className={estilos.falha} role="alert">
            <p>Não deu para carregar os passos.</p>
            <button className={estilos.principal} onClick={carregar}>
              Tentar de novo
            </button>
          </div>
        )}

        {pronta && (
          <>
            {temVideo && (
              <PlayerSequencia
                key={sequenciaParaTexto(sequencia)}
                sequencia={sequencia}
                videos={videos}
              />
            )}
            <p className={estilos.dica}>
              Toque num passo para trocar.
              {temRepetido && ' Alguns se repetem nesta sequência.'}
            </p>
            <ol className={estilos.lista}>
              {sequencia.map((passo, indice) => (
                <li key={indice}>
                  <button className={estilos.passo} onClick={() => trocar(indice)}>
                    <span className={estilos.nome}>
                      <span className={estilos.oculto}>Trocar </span>
                      <Nome texto={passo.nome} />
                    </span>
                    <span
                      className={`${estilos.perna} ${
                        passo.perna_inicio === 'direita' ? estilos.direita : estilos.esquerda
                      }`}
                    >
                      {passo.perna_inicio === 'direita' ? 'Direita' : 'Esquerda'},{' '}
                      {passo.total_pisadas}
                      <span className={estilos.oculto}> pisadas</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <button className={estilos.enviar} onClick={enviar}>
              Enviar por link
            </button>
          </>
        )}
      </main>

      {pronta && (
        <footer className={estilos.rodape}>
          <div className={estilos.aviso} aria-live="polite">
            {aviso && <span>{aviso.texto}</span>}
            {aviso?.anterior && (
              <button className={estilos.desfazer} onClick={desfazer}>
                Desfazer
              </button>
            )}
          </div>
          <div className={estilos.acoes}>
            <button className={estilos.secundario} onClick={montarOutra}>
              Montar outra
            </button>
            <button ref={praticarRef} className={estilos.principal} onClick={praticar}>
              Praticar
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
