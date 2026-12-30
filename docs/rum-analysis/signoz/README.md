# ![SigNoz Logo](../logos/signoz.svg)

Self-hosted SigNoz Community Edition is an open-source observability platform for monitoring and analyzing application performance.

## What is SigNoz?

SigNoz is an observability platform built with OpenTelemetry. It collects traces, metrics, and logs in a single backend and provides a unified UI for visualizing application performance, errors, and infrastructure health.

## Relevant Features for Web Performance

### RUM and Web Vitals

SigNoz supports ingesting Core Web Vitals (LCP, INP, CLS, TTFB, FCP) as traces or metrics.

### Distributed Tracing

OpenTelemetry-native. Next.js, NestJS, Redis, and micro-frontends can all be instrumented to send traces to the same SigNoz instance.

### Dashboards

Pre-built and custom dashboards. Core Web Vitals templates can be imported and used to visualize key performance metrics. Custom dashboards can filter by page URL, browser, device, and other relevant dimensions.

### Alerts and Notifications

Threshold-based alerts on metrics and traces. Useful for proactively monitoring web performance regressions.

### Infrastructure Monitoring

Host-level metrics (CPU, memory, disk, network) via the OpenTelemetry `hostmetrics` receiver.

### HTTP Endpoint & TLS Monitoring

OpenTelemetry `httpcheck` receiver examines HTTP/HTTPS endpoints on a schedule and tracks TLS certificate expiry. Can monitor Nginx-served sites and alert before certificates expire.

## Supporting Stack

### <image src="../logos/OpenTelemetry.svg" alt="OpenTelemetry logo" width="260" fill="#444">

<abbr title="OpenTelemetry">OTel</abbr> is a <abbr title="Cloud Native Computing Foundation">CNCF</abbr> open standard for collecting traces, metrics, and logs from any application, in any language, and exporting them to any backend. Instrument once, route anywhere: <abbr title="OpenTelemetry Protocol">OTLP</abbr> is the wire protocol that carries telemetry from app to observability platform. No vendor lock-in, no code rewrite.

### <image src="../logos/docker.svg" alt="Docker logo" width="260" fill="#444">

SigNoz Community Edition runs on Docker (Compose). Requires Docker Engine 20.10+ and at least 4 GB of memory allocated to Docker.

## Documentation

- [Initialization](./init.md) — deployment, ports, verification
- [Next.js Web Vitals](./nextjs.md) — attribution limits
