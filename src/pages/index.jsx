import Head from 'next/head';
import TelaSequencia from '../components/TelaSequencia.jsx';
import { listarVideos } from '../lib/videos.js';

export function getStaticProps() {
  return { props: { videos: listarVideos() } };
}

export default function Inicio({ videos }) {
  return (
    <>
      <Head>
        <title>ForroZim: sequências de passos de forró</title>
        <meta name="description" content="Monte sequências de passos de forró para treinar." />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#ff6b3d" />
        <link rel="icon" href="/icone.svg" type="image/svg+xml" />
      </Head>
      <TelaSequencia videos={videos} />
    </>
  );
}
