# ![SigNoz Logo](../logos/signoz.svg) Initialization

Deployment of SigNoz Community Edition on a self-hosted server using Foundry (Docker Compose mode).

## Prerequisites

- <img src="../logos/docker.svg" alt="Docker Logo" width="120"> `--version ^20.10`
- Docker Compose v2
- At least 4 GB of memory available for Docker
- Ports 8080 (UI), 4317 (OTLP gRPC), 4318 (OTLP HTTP) free

## Where SigNoz runs

The Next.js app produces OpenTelemetry spans using `@vercel/otel` and sends them over OTLP/HTTP to the SigNoz collector running on the server.

### Flow

- Next.js app (local or server) → `@vercel/otel` → OTLP/HTTP :4318
- SigNoz (Docker on Mini Forum) → ingests, stores in ClickHouse, displays in UI

## Port check

Before deploying, check that the required ports are free:

```bash
sudo ss -tlnp | grep -E ':(8080|4317|4318)\b'
```

No output means the ports are free. If a port is already in use, either
stop the conflicting service or change the port mapping in the deployment
configuration.

## Deployment

Use the official Foundry method.

```bash
# 1. Create a dedicated directory (do not run in $HOME directly)
mkdir -p ~/signoz && cd ~/signoz

# 2. Install foundryctl
curl -fsSL https://signoz.io/foundry.sh | bash

# 3. Create casting.yaml
cat > casting.yaml << 'EOF'
apiVersion: v1alpha1
kind: Installation
metadata:
  name: signoz
spec:
  deployment:
    flavor: compose
    mode: docker
EOF

# 4. Deploy
foundryctl cast -f casting.yaml
```

Foundry generates a `pours/` directory containing the Docker Compose
files and configuration. The `casting.yaml` and `casting.yaml.lock` files
remain in `~/signoz/`.

## Verification

### Containers

```bash
docker ps --filter "name=signoz"
```

Expected: 5 permanent containers plus 1 ephemeral migrator.

| Container                                   | Role                                              |
| ------------------------------------------- | ------------------------------------------------- |
| `signoz-signoz-0`                           | SigNoz server (UI + API), port 8080               |
| `signoz-ingester-1`                         | OTLP collector, ports 4317 (gRPC) and 4318 (HTTP) |
| `signoz-telemetrystore-clickhouse-0-0`      | ClickHouse (traces, metrics, logs)                |
| `signoz-telemetrykeeper-clickhousekeeper-0` | ClickHouse Keeper (coordination)                  |
| `signoz-metastore-postgres-0`               | PostgreSQL (SigNoz metadata)                      |
| `signoz-telemetrystore-migrator`            | One-shot schema migration, exits after completion |

The `signoz-telemetrystore-migrator` container is a one-shot job. It runs
ClickHouse schema migrations at startup and exits with code 0 when done.
An `Exited` status for this container is expected and not an error.

### Backend health

```bash
curl http://<server-ip>/api/v1/health
```

Expected response: `{"status":"ok"}`.

### UI access

Open the SigNoz UI in a browser:

```
http://<server-ip>:8080/
```

On first visit, create an admin account. The account is stored in the SigNoz metadata database (PostgreSQL).
The admin account created on first signup is for human access to the SigNoz UI only.
Telemetry sources (frontend, backend, Nginx, etc.) send data via OTLP ports 4317/4318 and do not use this account.

### OTLP ingestion ports

```bash
sudo ss -tlnp | grep -E ':(4317|4318)\b'
```

Both ports should be listening. They are used by OpenTelemetry SDKs and
Collectors to send traces, metrics, and logs to SigNoz.

## Troubleshooting

| Symptom                              | Cause                                             | Fix                                                                                          |
| ------------------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `signoz-signoz-0` restarts in a loop | Stale migration lock from an interrupted install  | `docker exec <postgres-container> psql -U signoz -d signoz -c "DELETE FROM migration_lock;"` |
| A container is `unhealthy`           | Insufficient memory (SigNoz needs at least 4 GB)  | Increase Docker memory limit                                                                 |
| ClickHouse bootstrap hangs           | Slow download of the histogram binary from GitHub | Wait or restart the stack                                                                    |

## Production deployment notes

In production, the browser sends telemetry to SigNoz directly, so the collector must be reachable over HTTPS from the public domain. Three changes are required beyond local setup:

- Expose `NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` and `NEXT_PUBLIC_OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` as `ARG` in the `Dockerfile` and pass them through `build.args` in `docker-compose.yml`. Next.js inlines `NEXT_PUBLIC_*` variables at build time, so a rebuild with `--no-cache` is mandatory after any change.
- Add `location = /v1/traces` and `location = /v1/metrics` blocks in the Nginx config to proxy those paths to `127.0.0.1:4318` instead of the Next.js app on `3040` — otherwise they fall through to `location /` and return 404.
- Point the endpoints at `https://webperfs.webdesignord.fr/v1/traces` and `/v1/metrics` so the browser stays same-origin (no CORS, no mixed content).

Verify with:

```bash
docker exec web-perf-lab-app grep -r "webperfs.webdesignord.fr" .next/static/
```
