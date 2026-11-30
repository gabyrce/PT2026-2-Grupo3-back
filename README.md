# Stock.io — Back-end

API do Stock.io, responsável por autenticação, usuários, lojas, produtos, categorias, imagens, avaliações e comentários.

O projeto usa NestJS, TypeScript, Prisma e SQLite.

## Requisitos

- Node.js e npm
- SQLite, utilizado pelo Prisma

## Instalação e configuração

Na raiz deste repositório, instale as dependências:

```bash
npm ci
```

Crie um arquivo `.env` na raiz do projeto com as configurações locais:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="substitua-por-uma-chave-local"
PORT=3001
```

Use uma chave própria para `JWT_SECRET`. Não envie o arquivo `.env` ao GitHub.

Aplique as migrações e gere o cliente Prisma:

```bash
npx prisma migrate deploy
npx prisma generate
```

Inicie a API em modo de desenvolvimento:

```bash
npm run start:dev
```

Por padrão, a API fica disponível em [http://localhost:3001](http://localhost:3001). Os arquivos enviados são servidos pelo caminho `/uploads/`.

## Banco de demonstração

O banco SQLite e os arquivos da pasta `uploads/` são locais a cada computador. Para preparar um catálogo de demonstração com categorias, lojas, produtos, imagens e avaliações, siga o guia:

[`docs/preparar-banco-local.md`](docs/preparar-banco-local.md)

O processo usa uma conta previamente cadastrada como dona das lojas. O guia contém os comandos de prévia e execução dos scripts de catálogo e avaliações.

Para abrir o banco local em uma interface visual:

```bash
npx prisma studio
```

As fotos carregadas e o banco SQLite local não são compartilhados automaticamente pelo GitHub. Cada pessoa precisa preparar os próprios dados e arquivos locais conforme o guia.

## Scripts disponíveis

```bash
npm run start
npm run start:dev
npm run start:prod
npm run build
npm run test
npm run test:e2e
npm run test:cov
npm run lint
npm run seed:categorias
```

- `npm run start:dev` inicia a API em modo de desenvolvimento.
- `npm run build` compila o projeto.
- `npm run test` executa os testes unitários.
- `npm run test:e2e` executa os testes de integração.
- `npm run test:cov` gera a cobertura de testes.
- `npm run lint` verifica problemas de código.
- `npm run seed:categorias` executa o seed independente de categorias.

## Principais módulos

- **Autenticação e usuários:** cadastro, login e operações de perfil.
- **Lojas:** criação, consulta, edição e exclusão com verificação de autorização.
- **Produtos:** criação, consulta, edição e exclusão.
- **Imagens:** upload e gerenciamento das imagens de produtos e lojas.
- **Categorias:** consulta e operações de gerenciamento.
- **Avaliações e comentários:** criação e consulta de avaliações e respostas.

## Tecnologias

- NestJS
- TypeScript
- Prisma
- SQLite
- Jest
