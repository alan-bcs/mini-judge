# 🚀 Mini-Judge

Um sistema de Online Judge simples, elegante e funcional inspirado no **CSES Problem Set**.
Construído com uma arquitetura robusta para avaliar códigos em múltiplas linguagens (Python, C++ e Haskell) executando em contêineres Docker isolados.

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React, TypeScript, Vite, Monaco Editor (para o editor de código).
- **Backend:** NestJS, TypeScript, BullMQ, Prisma ORM.
- **Banco de Dados:** PostgreSQL, Redis (para a fila do BullMQ).
- **Execução:** Docker (`child_process.spawn`) isolando submissões por tempo e memória.

## ✨ Funcionalidades

- **Múltiplas Linguagens:** Roda Python 3 (`python:3.9-alpine`), C++ (`gcc:latest`) e Haskell (`haskell:latest`).
- **Isolamento e Segurança:** Todo código é rodado de forma isolada dentro do Docker sem acesso à rede, com limites restritos de memória (MB) e limite de tempo (TLE).
- **Processamento Assíncrono:** As submissões entram numa fila via **BullMQ/Redis** e um `Worker` avalia de forma background sem travar a API.
- **Interface Intuitiva:** 
  - **Destaque Visual:** Problemas resolvidos ficam destacados em verde.
  - **Caching:** Ao voltar num problema, o último código submetido pelo usuário é puxado do banco e mantido no editor.
  - **Resultados Detalhados:** Após submeter, o usuário recebe um breakdown de todos os casos de teste mostrando Tempo (ms) e Veredito (ACCEPTED, WRONG_ANSWER, TLE, etc).

## 🚀 Como Rodar Localmente

### 1. Pré-requisitos
Certifique-se de ter instalado:
- Node.js (v18+)
- Docker e Docker Compose (o Docker Daemon deve estar rodando)
- PostgreSQL
- Redis

### 2. Configurando o Backend e o Banco
Instale as dependências:
```bash
npm install
```

Suba o Banco de Dados (PostgreSQL) e o Redis (exemplo via Docker):
```bash
docker run --name postgres-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
docker run --name redis-db -p 6379:6379 -d redis
```

Configure o arquivo `.env` com a URL do banco (exemplo):
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/minijudge?schema=public"
```

Rode as migrations e popule o banco:
```bash
npx prisma db push
npx prisma generate
npm run ts-node seed.ts
```

Inicie o servidor (NestJS):
```bash
npm run start:dev
```

### 3. Configurando o Frontend
Abra um novo terminal e vá para a pasta `frontend-app`:
```bash
cd frontend-app
npm install
npm run dev
```

### 4. Acessar a Plataforma
O frontend rodará na porta que o Vite escolher (geralmente `http://localhost:5173` ou `http://localhost:8080` caso você use um servidor estático).
Acesse no seu navegador, cadastre-se, logue e resolva os problemas!
