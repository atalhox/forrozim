import fs from 'node:fs';
import path from 'node:path';

const PASTA_VIDEOS = path.join(process.cwd(), 'public', 'videos');

// Slugs dos passos que têm vídeo em public/videos
export function listarVideos(pasta = PASTA_VIDEOS) {
  if (!fs.existsSync(pasta)) return [];

  return fs
    .readdirSync(pasta)
    .filter((arquivo) => arquivo.endsWith('.mp4'))
    .map((arquivo) => arquivo.slice(0, -'.mp4'.length))
    .sort();
}
