# SIC - Back-end

API do SIC (Sistema Integrado de Caronas), feita com Node.js, Express, TypeScript e Supabase.

O back-end é responsável por processar cadastros, autenticação, motoristas, carros, caronas, solicitações de passageiros, avaliações e atualização de perfil. O front-end deve consumir esta API HTTP, e não acessar o Supabase diretamente.

## Stack principal

- Node.js
- Express
- TypeScript
- Supabase JS SDK
- Supabase Auth Admin
- PostgreSQL via Supabase
- JWT para autenticação das rotas protegidas
- bcryptjs para hash de senha
- dotenv para variáveis de ambiente

## Pré-requisitos

- Node.js 18+ recomendado
- npm
- Git
- Projeto Supabase configurado
- Banco Supabase com as tabelas do SIC criadas

## Docker

Este repositório ainda não possui `Dockerfile` nem `docker-compose.yml`.

Por enquanto, o fluxo oficial local é rodar com Node.js e npm:

```bash
npm install
npm run dev
```

## Instalação local

```bash
git clone https://github.com/P4m3l4m4r14/SIC-Back-end.git
cd SIC-Back-end
npm install
```

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto.

Exemplo de `.env.example`:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua_service_role_key
JWT_SECRET=um_segredo_forte_para_assinar_tokens
PORT=3000
```

Descrição das variáveis:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `SUPABASE_URL` | Sim | URL do projeto Supabase. |
| `SUPABASE_KEY` | Sim | Chave usada pelo backend para acessar o Supabase. Deve ser uma chave com permissão para inserir, buscar e atualizar dados. |
| `JWT_SECRET` | Sim | Segredo usado para assinar e validar tokens JWT. |
| `PORT` | Não | Porta do servidor Express. Se não for definida, a aplicação usa a porta configurada no código ou o padrão local. |

Cuidados:

- Não commite `.env`.
- Não envie `SUPABASE_KEY` em grupo público.
- A chave elevada do Supabase deve ficar somente no backend.
- Em produção, use variáveis de ambiente do serviço de hospedagem.

## Banco de dados

O banco usado é PostgreSQL no Supabase.

Este repositório ainda não possui migrations ou seeds versionadas. Portanto, não existem comandos como `npm run migrate` ou `npm run seed` no momento.

O schema atual esperado pela API usa tabelas como:

- `User`
- `cnh`
- `driver`
- `carro`
- `carona`
- `carona_passengers`

Pontos importantes do schema atual:

- `User.user_id` é UUID e identifica o usuário.
- `driver.driver_id` é UUID e identifica o motorista.
- `driver.user_id` referencia `User.user_id`.
- `carro.driver_id` referencia `driver.driver_id`.
- `carona.driver_id` referencia `driver.driver_id`.
- `carona.car_id` referencia `carro.car_id`.
- `carona.max_passengers` guarda a quantidade de vagas da carona.
- `carona_passengers.passenger_id` referencia `User.user_id`.

Permissões necessárias no Supabase:

```sql
grant usage on schema public to service_role;

grant select, insert, update, delete on table public."User" to service_role;
grant select, insert, update, delete on table public.cnh to service_role;
grant select, insert, update, delete on table public.driver to service_role;
grant select, insert, update, delete on table public.carro to service_role;
grant select, insert, update, delete on table public.carona to service_role;
grant select, insert, update, delete on table public.carona_passengers to service_role;

notify pgrst, 'reload schema';
```

Observação: no schema atual não existe coluna `status` em `carona_passengers`. Por isso, sem alterar o banco, aceitar passageiro retorna sucesso mantendo a solicitação, e negar remove a solicitação.

## Rodar em desenvolvimento

```bash
npm run dev
```

A API fica disponível em:

```txt
http://localhost:3000
```

## Rodar em modo produção

O script atual de produção é:

```bash
npm start
```

Ele executa:

```bash
ts-node src/server.ts
```

Para uma produção mais robusta, o ideal depois é adicionar um build TypeScript, por exemplo:

```bash
npx tsc
node dist/server.js
```

Hoje esse fluxo ainda não está configurado no `package.json`.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Sobe o servidor com `ts-node-dev`, reiniciando ao salvar arquivos. |
| `npm start` | Sobe o servidor com `ts-node`. |
| `npm test` | Ainda não possui testes configurados. O script atual apenas retorna erro padrão. |
| `npx tsc --noEmit` | Valida os tipos TypeScript sem gerar arquivos. |

## Autenticação

Rotas protegidas usam token JWT no header:

```txt
Authorization: Bearer <token>
```

O token é retornado em `POST /auth/login`.

Payload assinado no token:

```json
{
  "id": "uuid-do-usuario",
  "sub": "uuid-do-usuario",
  "email": "usuario@email.com"
}
```

## Formato de erro

A API usa principalmente estes formatos:

```json
{
  "status": "error",
  "message": "Mensagem do erro."
}
```

ou, em algumas rotas antigas:

```json
{
  "status": "error",
  "erro": "Mensagem do erro."
}
```

O ideal para evolução futura é padronizar tudo em `status` e `message`.

## Documentação da API

Ainda não há Swagger ou coleção Postman versionada no repositório. Abaixo está o contrato das rotas existentes hoje.

### Auth

#### POST `/auth/cadastro`

Cria usuário.

Body:

```json
{
  "email": "usuario@email.com",
  "username": "usuario_teste",
  "senha": "Teste123456",
  "name": "Usuário Teste",
  "cpf": "90000000001",
  "fone": "88999990001",
  "profilePhoto": "https://example.com/profile.png",
  "bornDate": "2000-01-01"
}
```

Resposta:

```json
{
  "status": "success",
  "message": "Usuário cadastrado com sucesso!",
  "user": {
    "id": "uuid-do-usuario",
    "name": "Usuário Teste"
  }
}
```

#### POST `/auth/login`

Login por `email` ou `username`.

Body com email:

```json
{
  "email": "usuario@email.com",
  "senha": "Teste123456"
}
```

Body com username:

```json
{
  "username": "usuario_teste",
  "senha": "Teste123456"
}
```

Resposta:

```json
{
  "token": "jwt",
  "user": {
    "id": "uuid-do-usuario",
    "name": "Usuário Teste",
    "email": "usuario@email.com",
    "cpf": "90000000001",
    "username": "usuario_teste"
  }
}
```

### Motorista e carro

#### POST `/drivers`

Cadastra motorista, CNH e carro inicial.

Body:

```json
{
  "userId": "uuid-do-usuario",
  "cnhNumber": "90000000001",
  "crlv": "CRLV900000001",
  "plate": "ABC1D23",
  "carName": "Carro Teste"
}
```

Resposta:

```json
{
  "driver": {
    "id": "uuid-do-motorista",
    "userId": "uuid-do-usuario",
    "cnhNumber": "90000000001",
    "carId": "uuid-do-carro"
  },
  "car": {
    "carId": "uuid-do-carro",
    "carName": "Carro Teste",
    "plate": "ABC1D23",
    "driverId": "uuid-do-motorista",
    "crlv": "CRLV900000001",
    "kmPerL": null
  }
}
```

#### POST `/cars`

Cadastra carro para motorista existente.

Body:

```json
{
  "driverId": "uuid-do-motorista",
  "carName": "Carro Teste",
  "plate": "ABC1D23",
  "crlv": "CRLV900000001",
  "kmPerL": 10
}
```

#### POST `/cars/edit`

Protegida por token. Edita o carro do motorista logado.

Body:

```json
{
  "carName": "Novo Nome",
  "plate": "ABC1D23",
  "crlv": "CRLV900000002",
  "kmPerL": 12
}
```

Resposta:

```json
{
  "status": "success",
  "message": "Carro atualizado com sucesso."
}
```

### Perfil

#### POST `/perfil/editar-perfil`

Protegida por token. Edita dados básicos do usuário logado.

Body:

```json
{
  "name": "Novo Nome",
  "fone": "88999990001",
  "profilePhoto": "https://example.com/profile.png"
}
```

Resposta:

```json
{
  "status": "success",
  "message": "Perfil atualizado com sucesso."
}
```

#### POST `/perfil/editar-senha`

Protegida por token. Edita senha do usuário logado.

Body:

```json
{
  "senhaAntiga": "Teste123456",
  "senhaNova": "NovaSenha123456"
}
```

Resposta:

```json
{
  "status": "success",
  "message": "Senha atualizada com sucesso."
}
```

### Caronas

#### GET `/caronas`

Lista caronas. Por padrão, lista caronas com status `pendente`.

Query params opcionais:

```txt
origem=62000-000
destino=62010-000
data=2026-06-25
status=pendente
```

Resposta:

```json
{
  "caronas": [
    {
      "idCarona": "uuid-da-carona",
      "idMotorista": "uuid-do-motorista",
      "idCarro": "uuid-do-carro",
      "status": "pendente",
      "valorPorPassageiro": 3,
      "kmRodados": 20,
      "maxPassageiros": 4,
      "cepInicial": "62000-000",
      "cepFinal": "62010-000",
      "dataCarona": "2026-06-25",
      "horaCarona": "14:30:00"
    }
  ]
}
```

#### POST `/caronas/calcular`

Calcula valor sugerido por passageiro.

Body:

```json
{
  "idCarro": "uuid-do-carro",
  "kmRodados": 20,
  "precoCombustivel": 6,
  "maxPassageiros": 4
}
```

Resposta:

```json
{
  "status": "success",
  "custoTotalCombustivel": 12,
  "valorPorPassageiro": 3,
  "emissaoCarbonoKg": 2.4
}
```

#### POST `/caronas/criar`

Cria uma carona.

Body:

```json
{
  "idMotorista": "uuid-do-motorista",
  "idCarro": "uuid-do-carro",
  "kmRodados": 20,
  "cepInicial": "62000-000",
  "cepFinal": "62010-000",
  "dataCarona": "2026-06-25",
  "horaCarona": "14:30",
  "maxPassageiros": 4,
  "valorPorPassageiro": 3
}
```

#### PATCH `/caronas/:caronaId/executar`

Muda o status da carona para `em_andamento`.

#### PATCH `/caronas/:caronaId/finalizar`

Muda o status da carona para `finalizada`.

### Solicitações de passageiros

#### POST `/caronas/:caronaId/solicitacoes`

Passageiro solicita vaga em uma carona.

Body:

```json
{
  "passengerId": "uuid-do-usuario"
}
```

#### GET `/caronas/:caronaId/solicitacoes`

Lista solicitações de uma carona.

#### PATCH `/caronas/:caronaId/solicitacoes/:passengerId/aceitar`

Aceita passageiro.

#### PATCH `/caronas/:caronaId/solicitacoes/:passengerId/negar`

Recusa passageiro.

### Avaliação

#### POST `/caronas/:caronaId/avaliacao`

Registra avaliação de motorista ou passageiro.

Body:

```json
{
  "targetId": "uuid-do-motorista-ou-usuario",
  "targetType": "driver",
  "score": 5
}
```

`targetType` pode ser `driver` ou `passenger`.

## Testar manualmente com Postman ou Insomnia

Fluxo recomendado:

1. `POST /auth/cadastro`
2. `POST /auth/login`
3. Salvar o `token`
4. `POST /drivers` usando o `user.id`
5. `POST /caronas/calcular`
6. `POST /caronas/criar`
7. `GET /caronas`
8. `POST /caronas/:caronaId/solicitacoes`
9. `PATCH /caronas/:caronaId/solicitacoes/:passengerId/aceitar` ou `/negar`
10. `PATCH /caronas/:caronaId/executar`
11. `PATCH /caronas/:caronaId/finalizar`
12. `POST /caronas/:caronaId/avaliacao`

## Validação local

```bash
npx tsc --noEmit
```

O projeto ainda não tem suíte de testes automatizados configurada.

## Checklist antes de subir alterações

```bash
npx tsc --noEmit
git diff --check
```

## Passos para produção

1. Criar ou escolher o projeto Supabase de produção.
2. Garantir que o schema do banco de produção está alinhado com o schema usado pela API.
3. Configurar grants/permissões para a role usada pelo backend.
4. Configurar variáveis de ambiente no serviço de hospedagem:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
   - `JWT_SECRET`
   - `PORT`
5. Instalar dependências com `npm install`.
6. Iniciar a API com `npm start` ou configurar um processo equivalente no provedor.
7. Atualizar o front-end para apontar `EXPO_PUBLIC_API_URL` para a URL pública do backend.
8. Testar login, cadastro, cadastro de motorista, criação de carona e solicitação de vaga em produção.

## Pendências técnicas conhecidas

- Criar migrations e seeds versionadas.
- Adicionar Dockerfile e docker-compose, se o time quiser padronizar ambiente.
- Padronizar todos os erros em `{ status, message }`.
- Adicionar Swagger ou coleção Postman versionada.
- Criar testes unitários e de integração.
- Adicionar build TypeScript para produção com saída em `dist`.
- Se for necessário persistir status de solicitação, adicionar coluna `status` em `carona_passengers`.