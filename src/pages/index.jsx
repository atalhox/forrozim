import { listarVideos } from '../lib/videos.js';

export { default } from './gerador.jsx';

export function getStaticProps() {
  return { props: { videos: listarVideos() } };
}
