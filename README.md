# Habits

O Habits organiza rotinas semanais e registra sua conclusão. O repositório inclui a interface web, o aplicativo Expo e uma API Fastify com Prisma e SQLite.

## Web e API com Docker

```sh
docker compose up --build --wait
```

Abra [a interface web](http://localhost:8080) ou consulte [a saúde da API](http://localhost:3333/health). O Compose executa as migrações antes de iniciar a API. O volume `habits-data` conserva o SQLite entre reinicializações. A variável `WEB_PORT` pode alterar a porta do navegador.

Para incluir hábitos e histórico de demonstração em um banco vazio:

```sh
docker compose exec server node dist/prisma/seed.js
```

O seed encerra sem alterações quando já existem hábitos.

## Aplicativo mobile com Expo Go

Execute o Expo diretamente no computador. Em `mobile`, use `npm.cmd ci` na primeira instalação das dependências. Para abrir o aplicativo em um telefone, conecte os dois aparelhos à mesma rede e use `ipconfig` para encontrar o IPv4 do computador. Se a API estiver publicada apenas em localhost, defina `HABITS_LAN_IP` com esse IPv4 na raiz do repositório e rode `docker compose up -d server` para publicá-la na rede.

Na pasta `mobile`, substitua o IP do exemplo pelo IPv4 do computador.

```powershell
$env:HABITS_API_URL = 'http://192.168.1.50:3333'
npm.cmd start -- --go
```

Escaneie o QR com uma versão do [Expo Go compatível com o SDK 58](https://expo.dev/go?sdkVersion=58). No telefone, teste `http://IP_DO_COMPUTADOR:8081/status` para o Expo e `http://IP_DO_COMPUTADOR:3333/health` para a API. No iPhone, use a [mesma conta do Expo na CLI e no Expo Go](https://docs.expo.dev/get-started/start-developing/#open-the-app-on-your-device).

Para uma API disponível em localhost, o endereço padrão é `http://10.0.2.2:3333` no emulador Android e `http://localhost:3333` no simulador iOS. Se o Windows disser que `expo` não é reconhecido, conclua a instalação das dependências em `mobile` antes de rodar `npm.cmd start`.

## Desenvolvimento e testes

Use Node.js 22.13+ para os três projetos. Para iniciar uma API local, copie `server/.env.example` para `server/.env` e rode em `server`:

```sh
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Em `web`, execute `npm ci` e `npm run dev`. O servidor de desenvolvimento encaminha as chamadas de `/api` à porta 3333. Para uma API em outro endereço, configure `VITE_API_URL`.

Em `server`, `npm test` gera a versão compilada e testa as rotas em um SQLite temporário. Em `web`, use `npm run build`. Em `mobile`, use `npm run typecheck` e `npx expo export --platform all` para verificar os bundles de Android, iOS e web.

## Contrato da API

| Rota | Comportamento |
| --- | --- |
| `GET /health` | Retorna `{ "status": "ok" }` quando a API está ouvindo. |
| `POST /habits` | Cria um hábito com título de 1 a 120 caracteres e ao menos um dia da semana de 0 (domingo) a 6 (sábado), sem duplicatas. Retorna 201 ou 400. |
| `GET /day?date=AAAA-MM-DD` | Lista hábitos planejados e os IDs concluídos na data. |
| `PATCH /habits/:id/toggle` | Alterna um hábito planejado para hoje. Aceita `{ "date": "AAAA-MM-DD" }` ou corpo ausente para hoje. Retorna `{ "completed": true }` ou `false`. Usa 400 para entrada inválida, 404 para hábito inexistente e 409 para data ou recorrência incompatível. |
| `GET /summary` | Retorna totais por data de ocorrência e inclui o dia atual quando há hábitos planejados. |

O calendário da API usa o fuso `America/Sao_Paulo`. As rotas de data também aceitam timestamps ISO 8601 com fuso para compatibilidade com os clientes anteriores.
