import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import PlayerSequencia from '../src/components/PlayerSequencia.jsx';
import { slugDoPasso } from '../src/lib/slug.js';

const sequencia = [
  { id: 1, nome: 'Giro do condutor' },
  { id: 2, nome: 'Facão' },
  { id: 3, nome: 'Chicote' },
];

describe('slugDoPasso', () => {
  it.each([
    ['Facão', 'facao'],
    ['Manivela Dark-side', 'manivela-dark-side'],
    ['Giro do conduzido', 'giro-do-conduzido'],
  ])('converte "%s" em "%s"', (nome, slug) => {
    expect(slugDoPasso(nome)).toBe(slug);
  });
});

describe('PlayerSequencia', () => {
  let play;

  beforeEach(() => {
    jest.useFakeTimers();
    play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
    jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('toca os vídeos na ordem e para no fim', () => {
    render(
      <PlayerSequencia sequencia={sequencia} videos={['giro-do-condutor', 'facao', 'chicote']} />,
    );
    const src = () => screen.getByTestId('video-passo').getAttribute('src');

    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Tocar sequência'));
    expect(play).toHaveBeenCalledTimes(1);
    expect(src()).toBe('/videos/giro-do-condutor.mp4');

    fireEvent.ended(screen.getByTestId('video-passo'));
    expect(src()).toBe('/videos/facao.mp4');
    fireEvent.ended(screen.getByTestId('video-passo'));
    expect(src()).toBe('/videos/chicote.mp4');
    expect(play).toHaveBeenCalledTimes(3);

    fireEvent.ended(screen.getByTestId('video-passo'));
    expect(screen.getByText('Tocar sequência')).toBeInTheDocument();
  });

  it('mostra um aviso e segue adiante quando o passo não tem vídeo', () => {
    render(<PlayerSequencia sequencia={sequencia} videos={['giro-do-condutor', 'chicote']} />);

    fireEvent.click(screen.getByText('Tocar sequência'));
    fireEvent.ended(screen.getByTestId('video-passo'));
    expect(screen.getByText('Vídeo ainda não disponível')).toBeInTheDocument();

    act(() => jest.advanceTimersByTime(2500));
    expect(screen.getByTestId('video-passo').getAttribute('src')).toBe('/videos/chicote.mp4');
  });

  it('trata um arquivo com erro como passo sem vídeo', () => {
    render(<PlayerSequencia sequencia={sequencia} videos={['giro-do-condutor']} />);

    fireEvent.error(screen.getByTestId('video-passo'));
    expect(screen.getByText('Vídeo ainda não disponível')).toBeInTheDocument();
  });
});
