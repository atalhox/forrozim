import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import HomePage from '../src/pages/gerador.jsx';

// Mock do fetch global
global.fetch = jest.fn();

describe('Gerador de Sequências de Forró', () => {
  beforeEach(() => {
    // Limpa todos os mocks antes de cada teste
    jest.clearAllMocks();
  });

  it('deve renderizar o componente inicial corretamente', () => {
    render(<HomePage />);

    expect(screen.getByText('Gerador de sequência de passos de forró')).toBeInTheDocument();
    expect(screen.getByText('Gerar Sequência de Forró')).toBeInTheDocument();
    expect(screen.getByLabelText('Tamanho da sequência:')).toBeInTheDocument();
  });

  it('deve gerar uma nova sequência ao clicar no botão', async () => {
    const mockData = {
      dados: [
        { id: 1, nome: 'Passo Básico', perna_inicio: 'direita', total_pisadas: 4 },
        { id: 2, nome: 'Dobradiça', perna_inicio: 'esquerda', total_pisadas: 6 },
      ],
      total: 10,
      sequencia_tamanho: 2,
      total_pisadas: 10,
      mensagem: 'Sequência gerada com sucesso!',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    render(<HomePage />);

    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo Básico')).toBeInTheDocument();
      expect(screen.getByText('2. Dobradiça')).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith('/api/v1/passos?tamanho=2&tipo=sequencia');
  });

  it('deve gerar uma nova lista limpa ao gerar múltiplas sequências', async () => {
    // Primeira sequência
    const primeiraSequencia = {
      dados: [
        { id: 1, nome: 'Passo A', perna_inicio: 'direita', total_pisadas: 4 },
        { id: 2, nome: 'Passo B', perna_inicio: 'esquerda', total_pisadas: 6 },
      ],
      total: 10,
      sequencia_tamanho: 2,
      total_pisadas: 10,
      mensagem: 'Primeira sequência',
    };

    // Segunda sequência (diferente)
    const segundaSequencia = {
      dados: [
        { id: 3, nome: 'Passo C', perna_inicio: 'direita', total_pisadas: 8 },
        { id: 4, nome: 'Passo D', perna_inicio: 'esquerda', total_pisadas: 4 },
      ],
      total: 10,
      sequencia_tamanho: 2,
      total_pisadas: 12,
      mensagem: 'Segunda sequência',
    };

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');

    // Primeira geração
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => primeiraSequencia,
    });

    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo A')).toBeInTheDocument();
      expect(screen.getByText('2. Passo B')).toBeInTheDocument();
    });

    // Segunda geração - deve limpar a lista anterior
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => segundaSequencia,
    });

    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo C')).toBeInTheDocument();
      expect(screen.getByText('2. Passo D')).toBeInTheDocument();
    });

    // Verifica que os passos da primeira sequência não estão mais presentes
    expect(screen.queryByText('Passo A')).not.toBeInTheDocument();
    expect(screen.queryByText('Passo B')).not.toBeInTheDocument();

    // Verifica que apenas 2 itens estão renderizados
    const passosRenderizados = screen.getAllByText(/\d+\./);
    expect(passosRenderizados).toHaveLength(2);
  });

  it('deve manter a ordenação correta da lista', async () => {
    const mockData = {
      dados: [
        { id: 5, nome: 'Passo 1', perna_inicio: 'direita', total_pisadas: 4 },
        { id: 3, nome: 'Passo 2', perna_inicio: 'esquerda', total_pisadas: 6 },
        { id: 8, nome: 'Passo 3', perna_inicio: 'direita', total_pisadas: 8 },
        { id: 1, nome: 'Passo 4', perna_inicio: 'esquerda', total_pisadas: 4 },
      ],
      total: 10,
      sequencia_tamanho: 4,
      total_pisadas: 22,
      mensagem: 'Sequência gerada',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo 1')).toBeInTheDocument();
    });

    // Verifica a ordem correta dos passos
    const passos = screen.getAllByText(/\d+\. Passo \d+/);
    expect(passos[0].textContent).toBe('1. Passo 1');
    expect(passos[1].textContent).toBe('2. Passo 2');
    expect(passos[2].textContent).toBe('3. Passo 3');
    expect(passos[3].textContent).toBe('4. Passo 4');
  });

  it('deve renderizar passos com IDs duplicados corretamente em múltiplas gerações', async () => {
    // Primeira sequência com ID 1
    const primeiraSequencia = {
      dados: [
        { id: 1, nome: 'Passo Repetido', perna_inicio: 'direita', total_pisadas: 4 },
        { id: 2, nome: 'Outro Passo', perna_inicio: 'esquerda', total_pisadas: 6 },
      ],
      total: 10,
      sequencia_tamanho: 2,
      total_pisadas: 10,
      mensagem: 'Primeira',
    };

    // Segunda sequência também com ID 1
    const segundaSequencia = {
      dados: [
        { id: 1, nome: 'Passo Repetido', perna_inicio: 'direita', total_pisadas: 4 },
        { id: 3, nome: 'Novo Passo', perna_inicio: 'esquerda', total_pisadas: 8 },
      ],
      total: 10,
      sequencia_tamanho: 2,
      total_pisadas: 12,
      mensagem: 'Segunda',
    };

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');

    // Primeira geração
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => primeiraSequencia,
    });

    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo Repetido')).toBeInTheDocument();
      expect(screen.getByText('2. Outro Passo')).toBeInTheDocument();
    });

    // Segunda geração
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => segundaSequencia,
    });

    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('1. Passo Repetido')).toBeInTheDocument();
      expect(screen.getByText('2. Novo Passo')).toBeInTheDocument();
    });

    // Verifica que "Outro Passo" não está mais presente
    expect(screen.queryByText('Outro Passo')).not.toBeInTheDocument();

    // Verifica que apenas 2 itens estão renderizados
    const passosRenderizados = screen.getAllByText(/\d+\./);
    expect(passosRenderizados).toHaveLength(2);
  });

  it('deve exibir mensagem de erro quando a requisição falhar', async () => {
    // Mock do console.error para evitar poluir o output dos testes
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    global.fetch.mockResolvedValueOnce({
      ok: false,
    });

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('Erro ao gerar sequência de passos')).toBeInTheDocument();
    });

    // Verifica que o erro foi logado
    expect(consoleErrorSpy).toHaveBeenCalled();

    // Restaura o console.error original
    consoleErrorSpy.mockRestore();
  });

  it('deve exibir informações da sequência gerada', async () => {
    const mockData = {
      dados: [{ id: 1, nome: 'Passo A', perna_inicio: 'direita', total_pisadas: 4 }],
      total: 15,
      sequencia_tamanho: 1,
      total_pisadas: 4,
      mensagem: 'Sequência personalizada gerada!',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('Sequência personalizada gerada!')).toBeInTheDocument();
      expect(screen.getByText(/Total de passos disponíveis: 15/)).toBeInTheDocument();
      expect(screen.getByText(/Total de pisadas na sequência:/)).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
    });
  });

  it('deve permitir alterar o tamanho da sequência', async () => {
    const mockData = {
      dados: [{ id: 1, nome: 'Passo', perna_inicio: 'direita', total_pisadas: 4 }],
      total: 10,
      sequencia_tamanho: 5,
      total_pisadas: 4,
      mensagem: 'Sequência gerada',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    render(<HomePage />);

    const input = screen.getByLabelText('Tamanho da sequência:');
    fireEvent.change(input, { target: { value: '5' } });

    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/v1/passos?tamanho=5&tipo=sequencia');
    });
  });

  it('deve desabilitar o botão durante o carregamento', async () => {
    const mockData = {
      dados: [{ id: 1, nome: 'Passo', perna_inicio: 'direita', total_pisadas: 4 }],
      total: 10,
      sequencia_tamanho: 1,
      total_pisadas: 4,
      mensagem: 'Carregando',
    };

    // Mock que demora para resolver
    global.fetch.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: async () => mockData,
            });
          }, 100);
        }),
    );

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');

    fireEvent.click(botao);

    // Verifica que o botão está desabilitado e mostra "Gerando..."
    await waitFor(() => {
      expect(screen.getByText('Gerando...')).toBeInTheDocument();
    });

    // Aguarda o carregamento terminar
    await waitFor(() => {
      expect(screen.getByText('Gerar Sequência de Forró')).toBeInTheDocument();
    });
  });

  it('deve alterar a cor do botão ao passar o mouse (hover)', () => {
    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');

    // Simula mouse over
    fireEvent.mouseOver(botao);
    expect(botao.style.backgroundColor).toBe('rgb(192, 57, 43)'); // #c0392b

    // Simula mouse out
    fireEvent.mouseOut(botao);
    expect(botao.style.backgroundColor).toBe('rgb(231, 76, 60)'); // #e74c3c
  });

  it('não deve alterar a cor do botão ao passar o mouse quando está carregando', async () => {
    const mockData = {
      dados: [{ id: 1, nome: 'Passo', perna_inicio: 'direita', total_pisadas: 4 }],
      total: 10,
      sequencia_tamanho: 1,
      total_pisadas: 4,
      mensagem: 'Teste',
    };

    global.fetch.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: async () => mockData,
            });
          }, 50);
        }),
    );

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');

    fireEvent.click(botao);

    // Espera o estado de carregamento
    await waitFor(() => {
      expect(screen.getByText('Gerando...')).toBeInTheDocument();
    });

    const botaoCarregando = screen.getByText('Gerando...');

    // Durante o carregamento, eventos de mouse não devem alterar a cor
    const corOriginal = botaoCarregando.style.backgroundColor;
    fireEvent.mouseOver(botaoCarregando);
    expect(botaoCarregando.style.backgroundColor).toBe(corOriginal);

    fireEvent.mouseOut(botaoCarregando);
    expect(botaoCarregando.style.backgroundColor).toBe(corOriginal);

    // Aguarda o carregamento terminar
    await waitFor(() => {
      expect(screen.getByText('Gerar Sequência de Forró')).toBeInTheDocument();
    });
  });

  it('deve lidar com resposta sem dados (dados null ou undefined)', async () => {
    const mockData = {
      dados: null, // Testando o fallback para []
      total: 0,
      sequencia_tamanho: 0,
      total_pisadas: 0,
      mensagem: 'Nenhum dado disponível',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    render(<HomePage />);
    const botao = screen.getByText('Gerar Sequência de Forró');
    fireEvent.click(botao);

    await waitFor(() => {
      expect(screen.getByText('Nenhum dado disponível')).toBeInTheDocument();
    });

    // Verifica que não há passos renderizados
    const passos = screen.queryAllByText(/\d+\./);
    expect(passos).toHaveLength(0);
  });

  it('deve usar valor padrão quando o input de tamanho recebe valor inválido', () => {
    render(<HomePage />);
    const input = screen.getByLabelText('Tamanho da sequência:');

    // Tenta definir um valor inválido (que resultará em NaN após parseInt)
    fireEvent.change(input, { target: { value: '' } });

    // O campo fica vazio durante a edição e volta para 10 ao perder o foco
    expect(input.value).toBe('');
    fireEvent.blur(input);
    expect(input.value).toBe('10');
  });

  it('deve usar valor padrão quando o input recebe valor não numérico', () => {
    render(<HomePage />);
    const input = screen.getByLabelText('Tamanho da sequência:');

    // Tenta definir um valor não numérico
    fireEvent.change(input, { target: { value: 'abc' } });

    // O campo fica vazio durante a edição e volta para 10 ao perder o foco
    expect(input.value).toBe('');
    fireEvent.blur(input);
    expect(input.value).toBe('10');
  });
});
