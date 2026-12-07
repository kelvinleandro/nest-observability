# NestJS Observability Demo

A NestJS API instrumented with OpenTelemetry and monitored through Grafana LGTM: Grafana, Prometheus, Loki, and Tempo.

## Run the stack

Start the API and observability backend:

```bash
docker compose -f docker-compose.dev.yml up --build
```

- API: [http://localhost:3000](http://localhost:3000)
- Grafana: [http://localhost:3001](http://localhost:3001) (`admin` / `admin`)
- OTLP receivers: gRPC on `4317`, HTTP on `4318`

The Compose setup builds the API with the multi-stage [Dockerfile](./Dockerfile) and starts `grafana/otel-lgtm`.

## Endpoints and traffic

| Endpoint | Method | Behavior |
| --- | --- | --- |
| `/endpoint-a` | `GET` | Always succeeds (`200`) |
| `/endpoint-b` | `GET` | 30% chance of returning `500` to simulate intermittent errors |
| `/endpoint-c` | `GET` | Always succeeds (`200`) |

Generate traffic from another terminal:

```bash
node scripts/request-api.js
```

The script calls `/endpoint-a` every second, `/endpoint-b` every 10 seconds, `/endpoint-c` every minute, and a non-existent `/endpoint-d` every 10 seconds (producing `404` responses). Set `API_BASE_URL` to target a different API address.

## How observability is wired

The API starts OpenTelemetry before Nest and Express load. The production command in the [Dockerfile](./Dockerfile) and the `start:prod` package script use:

- `--import @opentelemetry/auto-instrumentations-node/register` to register the Node.js auto-instrumentation.
- `--experimental-loader=@opentelemetry/instrumentation/hook.mjs` so instrumentation can patch ESM dependencies before Nest and Express load.

The Compose environment configures the service name, OTLP/HTTP endpoint, protocol, and exporters for traces, metrics, and logs. Inside the Compose network, the API sends telemetry to `http://otel-lgtm:4318`; the LGTM OpenTelemetry Collector routes traces to Tempo, metrics to Prometheus, and logs to Loki.

### Traces and metrics

The auto-instrumentation records incoming HTTP requests without endpoint-specific telemetry code. Each request produces a trace that can be inspected in Tempo. The HTTP instrumentation also records request-duration histograms, including request counts and HTTP attributes used to group or filter metrics in Prometheus.

The bundled RED dashboards in Grafana show request rate, error rate, and duration. With the traffic generator running, `/endpoint-b` (intermittent `500` errors) and `/endpoint-d` (`404` errors) populate the error-rate panels. Nest-specific controller and service spans are not currently available with the Nest version used here; traces show the HTTP request rather than a span for every provider method.

### Logs

The Compose stack enables the OTLP logs exporter, but the sample API does not currently emit application logs through OpenTelemetry. The Nest console logger is not automatically forwarded to Loki. Add an OpenTelemetry-compatible Nest logger if application logs are needed there.

## Persistence and retention

The `otel-lgtm-data` named volume is mounted at `/data`, where LGTM stores Grafana and backend data. It persists across container recreation. Prometheus and Loki enforce 30-day retention (`30d` for Prometheus and `720h` for Loki), while Tempo uses its default retention (14 days).

```bash
docker compose -f docker-compose.dev.yml down
```

This keeps the volume. To remove it and its data, use `docker compose -f docker-compose.dev.yml down -v`.

## Tests

```bash
npm test
npm run test:e2e
```
