// Instrumentation setup for OpenTelemetry with Vercel integration on Server side
import { registerOTel, OTLPHttpJsonTraceExporter } from "@vercel/otel";

export function register() {
  registerOTel({
    serviceName:
      process.env.NEXT_PUBLIC_OTEL_SERVICE_NAME || "web-perf-frontend",
    attributes: {
      "service.version": process.env.GIT_SHA ?? "dev",
    },
    traceExporter: new OTLPHttpJsonTraceExporter({
      url:
        process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
        process.env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
        "http://localhost:4318/v1/traces",
    }),
  });
}
