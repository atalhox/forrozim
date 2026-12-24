# ForroZim - Gerador de Sequências de Passos de Forró

Um gerador de sequências de passos de forró desenvolvido com Next.js, React e PostgreSQL.

O projeto permite criar sequências aleatórias de passos de forró, alternando entre perna direita e esquerda para dar idéias de variações.

## Índice

- [ForroZim - Gerador de Sequências de Passos de Forró](#forrozim---gerador-de-sequências-de-passos-de-forró)
  - [Índice](#índice)
  - [Sobre o Projeto](#sobre-o-projeto)
    - [Características Principais](#características-principais)
  - [Funcionalidades](#funcionalidades)
  - [Tecnologias Utilizadas](#tecnologias-utilizadas)
    - [Frontend](#frontend)
    - [Backend](#backend)
    - [DevOps e Ferramentas](#devops-e-ferramentas)
  - [Pré-requisitos](#pré-requisitos)
  - [Instalação](#instalação)
  - [Configuração](#configuração)
    - [Banco de Dados](#banco-de-dados)
    - [Migrações](#migrações)
  - [Como Usar](#como-usar)
  - [API](#api)
    - [Endpoint: `/api/v1/passos`](#endpoint-apiv1passos)
      - [GET - Listar Passos ou Gerar Sequência](#get---listar-passos-ou-gerar-sequência)
  - [Estrutura do Projeto](#estrutura-do-projeto)
  - [Scripts Disponíveis](#scripts-disponíveis)
  - [Contribuição](#contribuição)
    - [Padrões de Commit](#padrões-de-commit)
  - [Licença](#licença)
  - [Autor](#autor)

## Sobre o Projeto

O ForroZim é uma aplicação web que ajuda dançarinos de forró a praticar e aprender novos passos.

O número de pisadas de cada passo define a perna que começa o seguinte: ímpar troca de perna, par mantém. Assim, cada passo encaixa no próximo.

### Características Principais

- **Passos que encaixam**: Cada passo começa com a perna que o anterior deixou livre
- **Base de Dados Rica**: 11 passos de forró, categorizados por perna de início
- **Interface Intuitiva**: Interface limpa e responsiva para fácil uso
- **Configurável**: Possibilidade de ajustar o tamanho da sequência (1-50 passos)

## Funcionalidades

- Geração de sequências aleatórias de passos de forró
- Encaixe entre os passos pela perna de início e pelo número de pisadas
- Troca de um único passo, sem mexer no restante
- Modo Praticar: tela cheia, contagem, avanço automático no ritmo escolhido e voz
- Link que abre a mesma sequência em outro aparelho
- Visualização clara dos passos com indicação da perna de início
- Configuração personalizada do tamanho da sequência
- Um passo só se repete depois que os outros da mesma perna já saíram
- Interface responsiva e moderna

## Tecnologias Utilizadas

### Frontend

- **Next.js 15.5.4** - Framework React para aplicações web
- **React 19.2.0** - Biblioteca para interfaces de usuário
- **JavaScript ES6+** - Linguagem de programação

### Backend

- **Next.js API Routes** - API serverless integrada
- **PostgreSQL 16.0** - Banco de dados relacional
- **node-pg-migrate** - Sistema de migrações de banco

### DevOps e Ferramentas

- **Docker Compose** - Containerização do banco de dados
- **ESLint** - Linting de código JavaScript
- **Prettier** - Formatação de código
- **Jest** - Framework de testes
- **Husky** - Git hooks para qualidade de código
- **Commitlint** - Padronização de commits

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**
- **Docker** e **Docker Compose**

## Instalação

1. **Clone o repositório**

   ```bash
   git clone https://github.com/atalhox/forrozim.git
   cd forrozim
   ```

2. **Instale as dependências**

   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**

   ```bash
   cp .env.example .env.development
   ```

   Configure as seguintes variáveis no arquivo `.env.development`:

   ```env
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432
   POSTGRES_USER=seu_usuario
   POSTGRES_DB=seu_db
   POSTGRES_PASSWORD=seu_password
   DATABASE_URL=postgresql://seu_usuario:sua_senha@localhost:5432/seu_db
   ```

## Configuração

### Banco de Dados

O projeto utiliza PostgreSQL com Docker. O banco de dados será configurado automaticamente quando você executar o comando de desenvolvimento.

### Migrações

O projeto inclui migrações automáticas que:

- Criam a tabela `passos` com os campos necessários
- Populam o banco com os 11 passos de forró

## Como Usar

1. **Inicie o ambiente de desenvolvimento**

   ```bash
   npm run dev
   ```

2. **Acesse a aplicação**
   Abra seu navegador e acesse: `http://localhost:3000`

3. **Gere sua sequência**
   - Ajuste o tamanho da sequência (1-50 passos)
   - Toque num passo para trocar só ele, ou em "Montar outra" para refazer tudo
   - Aproveite sua sequência personalizada!

## Vídeos dos passos

Coloque um `.mp4` por passo em `public/videos` e o app toca os clipes na ordem da sequência gerada. Os nomes dos arquivos e as dicas de gravação estão em [public/videos/LEIA-ME.md](public/videos/LEIA-ME.md).

## API

### Endpoint: `/api/v1/passos`

#### GET - Listar Passos ou Gerar Sequência

**Parâmetros:**

- `tamanho` (opcional): Número de passos na sequência (1-50, padrão: 10)
- `tipo` (opcional): Tipo de resposta (`sequencia` ou `todos`, padrão: `sequencia`)

**Exemplos:**

```bash
# Gerar sequência de 15 passos
GET /api/v1/passos?tamanho=15&tipo=sequencia

# Listar todos os passos disponíveis
GET /api/v1/passos?tipo=todos
```

Valores inválidos de `tamanho` ou `tipo` retornam erro `400`.

**Resposta de Sucesso:**

```json
{
  "mensagem": "Sequência de 15 passos gerada com sucesso!",
  "total": 30,
  "sequencia_tamanho": 15,
  "tipo_resposta": "sequencia",
  "dados": [
    {
      "id": 1,
      "nome": "Basicão Direita",
      "perna_inicio": "direita",
      "total_pisadas": 3,
      "created_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "nome": "Balancinho Esquerda",
      "perna_inicio": "esquerda",
      "total_pisadas": 3,
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

## Estrutura do Projeto

```
forrozim/
├── src/
│   ├── lib/
│   │   ├── compose.yaml          # Configuração Docker para PostgreSQL
│   │   ├── db.js                 # Configuração do banco de dados
│   │   ├── wait-for-db.js        # Script para aguardar banco estar pronto
│   │   └── migrations/           # Migrações do banco de dados
│   │       ├── 1759968632716_create-passos.js
│   │       └── 1759969610116_populate-passos-forro.js
│   └── pages/
│       ├── api/
│       │   └── v1/
│       │       └── passos/
│       │           └── index.js  # API principal dos passos
│       └── index.jsx             # Página inicial (tela Sequência)
├── coverage/                     # Relatórios de cobertura de testes
├── package.json                  # Dependências e scripts
├── next.config.mjs              # Configuração do Next.js
├── eslint.config.mjs            # Configuração do ESLint
├── jest.config.js               # Configuração do Jest
└── README.md                    # Este arquivo
```

## Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev                    # Inicia o servidor de desenvolvimento

# Banco de Dados
npm run services:up            # Inicia o PostgreSQL via Docker
npm run services:stop          # Para o PostgreSQL
npm run services:down          # Remove o container do PostgreSQL

# Migrações
npm run migrations:create      # Cria nova migração
npm run migrations:up          # Executa migrações pendentes

# Qualidade de Código
npm run lint                   # Executa ESLint
npm run lint:eslint:check      # Verifica problemas de lint
npm run lint:prettier:check    # Verifica formatação
npm run lint:prettier:fix      # Corrige formatação automaticamente
npm run format                 # Formata o código com Prettier

# Testes
npm run test                   # Executa testes
npm run test:watch             # Executa testes em modo watch

# Produção
npm run build                  # Build para produção
npm run start                  # Inicia servidor de produção
```

## Contribuição

Contribuições são sempre bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

### Padrões de Commit

O projeto utiliza o padrão [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona nova funcionalidade
fix: corrige bug
docs: atualiza documentação
style: mudanças de formatação
refactor: refatoração de código
test: adiciona ou modifica testes
chore: tarefas de manutenção
```

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Autor

Desenvolvido por [atalhox](https://github.com/atalhox)

**Aproveite seu forró!**
