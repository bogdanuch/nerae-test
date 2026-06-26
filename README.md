## Nurae WebSocket/API Task

This repository includes a NestJS controller/service implementation for the test task.

### What it does

- Connects to `wss://interview.nuraemobility.co.in/ws?token=...`
- Optionally calls `POST /reset` before each run
- Calls `GET /health` once before sending messages
- Sends a specified amount of websocket messages for `run` endpoint and  30 websocket messages for `test` endpoint (`ping 1`..`ping 30`)
- Calls `GET /messages` once to recover full server state when returning `test` or `run` response

### Configuration

1. Copy `.env.example` to `.env`
2. Fill your token:

```bash
cp .env.example .env
```

Then edit `.env` and set:

- `NURAE_TOKEN`
- `NURAE_HTTP_BASE_URL` (There is default one in .env.example)
- `NURAE_WS_BASE_URL` (There is default one in .env.example)

### Start server

```bash
npm run start:dev
```

### Swagger documentation

You can see swagger docs on http://localhost:3000/docs

### API endpoints

- `POST /nurae/run` — run flow (Run configurable flow: optional reset, send websocket messages)
- `POST /nurae/test` — run flow with preset amount of messages, run validations and always reset at end
- `POST /nurae/reset` — manual reset for token session

### Trigger flow run endpoint

```bash
curl -X POST http://localhost:3000/nurae/run \
  -H "Content-Type: application/json" \
  -d '{"totalMessages":30,"resetBeforeStart":true,"settleMs":1200}'
```

### Trigger test endpoint (runs flow with 30 messages + adds validation + resets afterwards)

```bash
curl -X POST http://localhost:3000/nurae/test \
  -H "Content-Type: application/json" \
  -d '{"totalMessages":30,"resetBeforeStart":true,"settleMs":1200}'
```

### Manual reset endpoint

```bash
curl -X POST http://localhost:3000/nurae/reset
```

### Automated e2e test (CI-friendly, no real token/network required)

The e2e suite mocks the external Nurae HTTP/WebSocket gateway via Nest provider overrides.

```bash
npm run test:e2e -- --runInBand
```

`POST /nurae/test` verifies:

- counters are strictly increasing
- state is reset after the test run (cleanup)
