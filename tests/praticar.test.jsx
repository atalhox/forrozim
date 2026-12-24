import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import Praticar from '../src/components/Praticar.jsx';

const sequencia = [
  { id: 1, nome: 'Manivela', perna_inicio: 'direita', total_pisadas: 5 },
  { id: 2, nome: 'Giro junto', perna_inicio: 'esquerda', total_pisadas: 3 },
];
const PISADA = 600; // 100 por minuto

const passar = (pisadas) => {
  for (let i = 0; i < pisadas; i++) act(() => jest.advanceTimersByTime(PISADA));
};
const clicar = (nome) => fireEvent.click(screen.getByRole('button', { name: nome }));
const titulo = () => screen.getByRole('heading', { level: 1 }).textContent.trim();

describe('Praticar', () => {
  let falas;
  let onSair;

  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
    falas = [];
    onSair = jest.fn();
    window.SpeechSynthesisUtterance = function Fala(texto) {
      this.text = texto;
    };
    window.speechSynthesis = {
      getVoices: () => [{ lang: 'en-US' }, { lang: 'pt_BR' }],
      speak: (fala) => falas.push(fala.text),
      cancel: jest.fn(),
    };
  });

  afterEach(() => {
    jest.useRealTimers();
    delete window.speechSynthesis;
    delete navigator.wakeLock;
  });

  const abrir = (props) =>
    render(<Praticar sequencia={sequencia} onSair={onSair} onMontarOutra={() => {}} {...props} />);

  it('conta 4, avança sozinho pelos passos e chega ao fim', () => {
    abrir();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('para começar')).toBeInTheDocument();
    passar(4);
    expect(screen.getByText('de 5 pisadas')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    passar(4);
    expect(screen.getByText('5')).toBeInTheDocument();
    passar(1);
    expect(titulo()).toBe('Giro junto');
    expect(screen.getByText('Perna esquerda')).toBeInTheDocument();
    expect(screen.getByText('Último passo')).toBeInTheDocument();
    passar(3);
    expect(titulo()).toBe('Fim');
  });

  it('fala o primeiro passo na contagem e o próximo antes de o atual terminar', () => {
    abrir();
    expect(falas).toEqual(['Manivela']);
    passar(4 + 1);
    expect(falas).toEqual(['Manivela']);
    passar(1);
    expect(falas).toEqual(['Manivela', 'Giro junto']);
    passar(6);
    expect(falas).toEqual(['Manivela', 'Giro junto', 'Fim']);
  });

  it('pausa ao tocar e continua do começo do passo, com nova contagem', () => {
    abrir();
    passar(4 + 6);
    clicar('Pausar');
    expect(screen.getByText('Giro junto, passo 2 de 2')).toBeInTheDocument();
    passar(20);
    expect(titulo()).toBe('Pausa');
    clicar('Continuar');
    expect(titulo()).toBe('Giro junto');
    expect(screen.getByText('para começar')).toBeInTheDocument();
    passar(4);
    expect(screen.getByText('de 3 pisadas')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('muda o ritmo e lembra dele', () => {
    abrir();
    clicar('Pausar');
    clicar('Mais devagar');
    expect(screen.getByText('90')).toBeInTheDocument();
    expect(window.localStorage.getItem('forrozim:ritmo')).toBe('90');
  });

  it('desliga a voz', () => {
    abrir();
    clicar('Pausar');
    fireEvent.click(screen.getByRole('switch'));
    clicar('Repetir do começo');
    passar(12);
    expect(falas).toEqual(['Manivela']);
  });

  it('não oferece voz quando o aparelho não tem português', () => {
    window.speechSynthesis.getVoices = () => [{ lang: 'en-US' }];
    abrir();
    passar(8);
    clicar('Pausar');
    expect(falas).toEqual([]);
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('mantém a tela acesa só durante o treino', async () => {
    const release = jest.fn();
    const request = jest.fn().mockResolvedValue({ release });
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
    await act(async () => {
      abrir();
    });
    expect(request).toHaveBeenCalledTimes(1);
    clicar('Pausar');
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('pausa quando o app vai para segundo plano', () => {
    abrir();
    const escondido = jest.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    expect(titulo()).toBe('Pausa');
    escondido.mockRestore();
  });

  it('sai pela pausa', () => {
    abrir();
    clicar('Pausar');
    clicar('Sair');
    expect(onSair).toHaveBeenCalled();
  });
});
