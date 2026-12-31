# Copilot instructions — web-perf-lab

## Project context

Next.js 16 app instrumented with OpenTelemetry and self-hosted SigNoz.

- Traces: `@vercel/otel` in `src/instrumentation.ts` (server/edge).
- Web Vitals metrics: `web-vitals` in `src/lib/web-vitals.ts` (browser).
- Metrics sent to SigNoz via OTLP/HTTP on ports 4317/4318.

## Conventions

- All documentation must be written in simple, clear English.
- No mention of Datadog or previous tooling in new docs.
- Commit messages follow Conventional Commits: `type(scope): short description`.
- One commit per logical subject. Commits must be atomic and reversible.
- Never commit secrets, API keys, or `.env` files.
- Telemetry must follow OpenTelemetry conventions.
- Prefer lowercase snake_case for metric names (e.g. `lcp`, `inp`, `cls`).

## SigNoz

- UI: http://192.168.1.65:8080
- OTLP HTTP: http://192.168.1.65:4318
- Services: `web-perf-frontend-local` (local), `web-perf-frontend` (prod)

## Workflow rules

- Before starting, inspect `git log --oneline -20` and `git status`.
- When history is scattered, use `git rebase -i` to group commits by theme.
- Never ask for confirmation before running git or npm commands; proceed.
- Do not run `npm run build` during intermediate commits. Use `npx tsc --noEmit` for type checking.
- Run `npm run build` only at the very end, once all commits are done.
- If typecheck fails, fix the issue and amend the current commit before moving on.
- Do not push to remote. Leave pushing to the user.

## Do not

- Modify SigNoz Collector config without explicit instruction.
- Add new dependencies unless strictly required.
- Break existing traces or metrics when adding new instrumentation.
- Commit `.vscode/mcp.json` (machine-specific config).
- Commit `.env` or any secret.
