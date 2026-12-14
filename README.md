# Lyadesck Workspace

Aplicação web para gestão e acompanhamento de solicitações,
desenvolvida como projeto de portfólio.

## Funcionalidades

- Dashboard com indicadores e distribuição de solicitações.
- Cadastro, consulta, edição e exclusão de solicitações.
- Atualização de status e classificação por prioridade.
- Pesquisa e filtros por status e prioridade.
- Área de usuários com solicitantes identificados nos registros.
- Relatórios operacionais por status e prioridade.
- Área de configurações com informações do Workspace.

## Tecnologias

### Frontend
- React
- TypeScript
- Vite
- Material UI
- Axios

### Backend
- Node.js
- Express
- API REST
- SQLite

## Arquitetura

O frontend consome a API REST por meio de um serviço Axios.
O backend disponibiliza as operações de gerenciamento de
solicitações e utiliza SQLite para persistência dos dados.

Principais diretórios:

- `src/components`: componentes da interface.
- `src/hooks`: hooks reutilizáveis.
- `src/services`: comunicação com a API.
- `src/types`: tipagens TypeScript.
- `server`: implementação do backend.

## Executar localmente

Instale as dependências:

```bash
npm install
```

Inicie a API em um terminal:

```bash
npm run api
```

Em outro terminal, inicie o frontend:

```bash
npm run dev -- --host 0.0.0.0
```

A aplicação estará disponível em:

`http://localhost:5173`

## Build de produção

```bash
npm run build
```

Os arquivos de produção são gerados no diretório `dist`.

## Observações sobre o escopo

- A área Usuários apresenta solicitantes derivados das solicitações.
  Não representa um módulo independente de cadastro de usuários.
- A área Configurações apresenta informações do ambiente;
  configurações editáveis persistentes não fazem parte desta versão.
- O projeto não deve ser considerado um sistema com autenticação
  ou autorização de usuários enquanto esses recursos não forem
  implementados.

## Projeto de portfólio

O Lyadesck demonstra integração entre frontend e backend,
consumo de API REST, persistência SQLite, operações CRUD,
componentização React e organização de código TypeScript.
