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
