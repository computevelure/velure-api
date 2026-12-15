# Velure API

Local HTTP interface to the Composer, Runtime, Artifacts and Verifier. Node.js 20+ and Git.

```sh
npm install --ignore-scripts
npm test
npm start
curl -H 'Content-Type: application/json' -d '{"input":"hello world"}' http://127.0.0.1:8787/v1/resolve
```

| Method | Path | JSON body |
|---|---|---|
| GET | /health | none |
| POST | /v1/resolve | input: string |
| POST | /v1/workflows | steps: ordered Composer steps |
| POST | /v1/verify | input: string, artifact: object |

Successful resolution includes artifact and replay report. The local registry persists results. Input validation, 1 MiB HTTP body limit and request concurrency cap are included. Oversized streamed requests may be disconnected. The CLI binds only to loopback. There is no authentication, TLS, production rate limiting or public deployment. Do not expose it publicly or enable browser access without a dedicated security design. No on-chain execution.

## V0.2.0 — self-hosted container

Generate a random API token and run the service locally:

```sh
export VELURE_API_TOKEN="$(openssl rand -hex 32)"
docker compose up -d --build --wait
curl -H "Authorization: Bearer $VELURE_API_TOKEN" -H 'Content-Type: application/json' -d '{"input":"hello world"}' http://127.0.0.1:8787/v1/resolve
```

Compose binds the host port only to localhost, runs as a non-root user with a read-only root filesystem, and persists artifacts in the named volume. Requests to computational endpoints require the token when configured; health is unauthenticated. The CLI refuses a non-loopback bind without a token. Stop with `docker compose down`; adding `-v` removes stored artifacts. The original local CLI works without a token on loopback, compatible with SDK/MCP 0.1.0. Their token support is not yet implemented; use curl for authenticated instances.

This is a self-hosting prototype, not public hosting. No TLS, per-user authorization, storage quota or distributed rate limiting; do not expose it directly to the internet. A trusted reverse proxy, secret provisioning, backup and operational review are required before external deployment. Do not put the token in browser JavaScript.
