import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import TelaSequencia from '../src/components/TelaSequencia.jsx';

const passos = [
  { id: 1, nome: 'Manivela', perna_inicio: 'direita', total_pisadas: 5 },
  { id: 2, nome: 'Panamericano', perna_inicio: 'direita', total_pisadas: 5 },
  { id: 3, nome: 'Giro do condutor', perna_inicio: 'direita', total_pisadas: 3 },
  { id: 4, nome: 'Chicote', perna_inicio: 'esquerda', total_pisadas: 5 },
  { id: 5, nome: 'Giro junto', perna_inicio: 'esquerda', total_pisadas: 3 },
  { id: 6, nome: 'Caminhada', perna_inicio: 'esquerda', total_pisadas: 3 },
];

const linhas = () => screen.getAllByRole('listitem').map((li) => li.textContent);
const abrir = async (props) => {
  render(<TelaSequencia {...props} />);
  await screen.findByRole('list');
};
const clicar = (nome) => fireEvent.click(screen.getByRole('button', { name: nome }));

describe('TelaSequencia', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ dados: passos }) });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete navigator.share;
    delete navigator.clipboard;
  });

  it('abre com 6 passos prontos e o endereço da sequência', async () => {
    await abrir();
    expect(linhas()).toHaveLength(6);
    expect(window.location.search).toMatch(/^\?s=\d(-\d){5}$/);
  });

  it('acrescenta e tira passos do fim e lembra a quantidade', async () => {
    await abrir();
    const antes = linhas();
    clicar('Acrescentar um passo');
    expect(linhas().slice(0, 6)).toEqual(antes);
    expect(screen.getByText('7 passos')).toBeInTheDocument();
    expect(screen.getByText(/Alguns se repetem/)).toBeInTheDocument();
    clicar('Tirar um passo');
    clicar('Tirar um passo');
    expect(linhas()).toEqual(antes.slice(0, 5));
    expect(window.localStorage.getItem('forrozim:tamanho')).toBe('5');
  });

  it('não passa dos limites', async () => {
    window.history.replaceState(null, '', '/?s=1');
    await abrir();
    clicar('Tirar um passo');
    expect(screen.getByText('1 passo')).toBeInTheDocument();
  });

  it('troca só o passo tocado', async () => {
    window.history.replaceState(null, '', '/?s=1-4-2');
    await abrir();
    const antes = linhas();
    clicar(/Trocar Chicote/);
    const depois = linhas();
    expect(depois[1]).not.toBe(antes[1]);
    expect([depois[0], depois[2]]).toEqual([antes[0], antes[2]]);
    expect(screen.getByText(/Chicote deu lugar a/)).toBeInTheDocument();
  });

  it('monta outra e desfaz', async () => {
    window.history.replaceState(null, '', '/?s=1-4-2');
    await abrir();
    const antes = linhas();
    clicar('Montar outra');
    clicar('Desfazer');
    expect(linhas()).toEqual(antes);
    expect(window.location.search).toBe('?s=1-4-2');
  });

  it('avisa quando o link tem passo que não existe mais', async () => {
    window.history.replaceState(null, '', '/?s=1-99-4');
    await abrir();
    expect(linhas()).toHaveLength(2);
    expect(screen.getByText(/não existem mais/)).toBeInTheDocument();
  });

  it('copia o link quando o aparelho não tem compartilhamento', async () => {
    const writeText = jest.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await abrir();
    clicar('Enviar por link');
    expect(await screen.findByText('Link copiado.')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  it('não copia quando a pessoa cancela o compartilhamento', async () => {
    const cancelado = Object.assign(new Error('cancelado'), { name: 'AbortError' });
    const share = jest.fn().mockRejectedValue(cancelado);
    const writeText = jest.fn();
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await abrir();
    clicar('Enviar por link');
    await waitFor(() => expect(share).toHaveBeenCalled());
    expect(writeText).not.toHaveBeenCalled();
  });

  it('mostra a falha e tenta de novo', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch.mockResolvedValueOnce({ ok: false });
    render(<TelaSequencia />);
    expect(await screen.findByText('Não deu para carregar os passos.')).toBeInTheDocument();
    clicar('Tentar de novo');
    expect(await screen.findByRole('list')).toBeInTheDocument();
  });

  it('abre a prática e devolve o foco ao sair', async () => {
    window.scrollTo = jest.fn();
    window.history.replaceState(null, '', '/?s=1-4');
    await abrir();
    clicar('Praticar');
    expect(screen.getByRole('button', { name: 'Pausar' })).toHaveFocus();
    clicar('Pausar');
    clicar('Sair');
    expect(linhas()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Praticar' })).toHaveFocus();
  });

  it('mostra o player só quando há vídeo', async () => {
    window.history.replaceState(null, '', '/?s=1-4');
    await abrir({ videos: ['chicote'] });
    expect(screen.getByText('Tocar sequência')).toBeInTheDocument();
  });
});
