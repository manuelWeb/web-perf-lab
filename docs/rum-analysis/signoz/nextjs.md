# Next.js Web Vitals

## Limits of the Metrics approach

Metrics can record the INP interaction target as a CSS selector. They cannot
provide the CSS selector for the LCP element or identify that element. Use the
Traces approach for that level of detail.

## Traces approach

The browser records each Web Vital as a child span in a `web-vitals` trace.
Each span includes the Web Vital name, value, rating, normalized page path,
browser name, and device type. The Metrics instrumentation remains enabled.

Set `NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` to the browser-reachable
OTLP/HTTP traces endpoint, ending in `/v1/traces`. The collector must allow
requests from the app's origin. This project does not change the collector
configuration.

The official [Web Vitals with Traces guide](https://signoz.io/docs/frontend-monitoring/web-vitals-with-traces/)
describes the setup. The imported **Web Vitals Monitoring** dashboard uses
these spans.
