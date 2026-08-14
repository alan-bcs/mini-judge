# Especificação de Projeto: Mini-Judge

## 1. Visão Geral do Projeto
O **Mini-Judge** é uma plataforma de avaliação algorítmica assíncrona, focada em validar conhecimentos de estruturas de dados e otimização (Big-O). O projeto é um MVP construído sob fortes princípios de Engenharia de Software e infraestrutura em nuvem, destacando orquestração de containers, mensageria e testes automatizados. 

**Objetivo Principal:** Demonstrar maturidade arquitetural e domínio de escalabilidade em sistemas backend complexos.

## 2. Stack Tecnológica
- **Linguagem Principal:** TypeScript
- **Framework Backend:** NestJS (Clean Architecture & Injeção de Dependência)
- **Banco de Dados:** PostgreSQL com Prisma ORM
- **Fila/Mensageria:** Redis + BullMQ (ou módulo nativo `@nestjs/bull`)
- **Infraestrutura/Sandboxing:** Docker (integração via `dockerode` ou `child_process`)
- **Testes:** Jest (Unitários e de Integração)
- **CI/CD:** GitHub Actions

## 3. Arquitetura (Fluxo de Execução Assíncrona)
A aplicação adota um modelo *Producer-Consumer* para garantir que a CPU do servidor não seja sobrecarregada pelas compilações.

1. **Submissão (Producer):** O usuário submete o código via requisição HTTP (`POST /submissions`).
2. **Registro:** A API (`SubmissionsModule`) registra a tentativa no banco de dados com status `PENDING` e enfileira um *job* no Redis. Retorna HTTP 202 Accepted.
3. **Fila:** O Redis gerencia o agendamento das submissões.
4. **Processamento (Consumer/Worker):** O `JudgeWorkerModule` escuta a fila, extrai o *job* e aciona o `DockerRunnerService`.
5. **Isolamento (Sandboxing):** O `DockerRunnerService` cria um container Docker efêmero, injeta o código do usuário, aplica as restrições (CPU, RAM, Rede) e executa o binário fornecendo os Casos de Teste via `stdin`.
6. **Avaliação Empírica:** Mede-se o tempo real de execução. 
    - Se estourar o `timeLimitMs`, o processo é encerrado de forma forçada (Time Limit Exceeded - TLE).
    - Se finalizar a tempo, o `stdout` é capturado e comparado com o `expectedOutput` (Accepted ou Wrong Answer).
7. **Atualização:** O *Worker* salva o veredito final e as métricas de tempo consumido no banco de dados.

## 4. Requisitos de Infraestrutura e Segurança (Sandboxing)
A execução de código não confiável exige bloqueios rigorosos no nível do container:
- **Air-Gap (Rede):** Desabilitar a interface de rede do container (`--network none`) para evitar conexões externas.
- **Filesystem:** Execução em modo *Read-Only* para impedir modificações maliciosas no sistema base do container.
- **Limites Físicos (cgroups):** Restrição rígida de memória (utilizando a métrica `memoryLimitMb` da questão) e uso restrito de CPU.
- **Timeouts:** Timeout gerenciado no orquestrador principal para garantir a destruição imediata de containers presos em loops infinitos.

## 5. Modelagem de Dados Relacional (Prisma)
- **User:** `id`, `name`, `email`, `passwordHash`
- **Problem:** `id`, `title`, `description`, `difficulty`, `timeLimitMs`, `memoryLimitMb`
- **TestCase:** `id`, `problemId`, `input`, `expectedOutput`, `isSample`
- **Submission:** `id`, `userId`, `problemId`, `code`, `language`, `status` (PENDING, ACCEPTED, WRONG_ANSWER, TLE, COMPILATION_ERROR, RUNTIME_ERROR), `executionTimeMs`, `createdAt`

## 6. Metodologia e Boas Práticas
- **Test-Driven (SaaS Book Inspired):** Foco em testes unitários para a lógica de orquestração do `DockerRunnerService` e testes de integração ponta-a-ponta para as rotas da API.
- **Integração Contínua:** Pipeline automatizado rodando linters e a suíte de testes no GitHub Actions.
- **Design de Código:** Manter separação estrita imposta pelo NestJS entre rotas HTTP (Controllers), regras de negócio (Services) e acesso a dados (Prisma Repositories).
