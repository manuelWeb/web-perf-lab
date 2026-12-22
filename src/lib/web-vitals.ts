import { metrics } from "@opentelemetry/api";
import {
  MeterProvider,
  PeriodicExportingMetricReader,
} from "@opentelemetry/sdk-metrics";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { onCLS, onLCP, onFCP, onTTFB } from "web-vitals";
import { onINP } from "web-vitals/attribution";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";

const resource = resourceFromAttributes({
  "service.name":
    process.env.NEXT_PUBLIC_OTEL_SERVICE_NAME || "web-perf-frontend",
  "service.version": process.env.NEXT_PUBLIC_OTEL_SERVICE_VERSION || "dev",
});

const metricReader = new PeriodicExportingMetricReader({
  exporter: new OTLPMetricExporter({
    url: process.env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
  }),
  exportIntervalMillis: 10000,
});

const meterProvider = new MeterProvider({
  resource,
  readers: [metricReader],
});

metrics.setGlobalMeterProvider(meterProvider);

const meter = metrics.getMeter("web-vitals");

const lcp = meter.createHistogram("lcp", {
  unit: "ms",
  description: "Largest Contentful Paint",
  advice: {
    explicitBucketBoundaries: [
      0, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 7500, 10000,
    ],
  },
});
const inp = meter.createHistogram("inp", {
  unit: "ms",
  description: "Interaction to Next Paint",
  advice: {
    explicitBucketBoundaries: [
      0, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000, 2000,
    ],
  },
});
const cls = meter.createHistogram("cls", {
  unit: "1",
  description: "Cumulative Layout Shift",
  advice: {
    explicitBucketBoundaries: [
      0, 0.025, 0.05, 0.1, 0.15, 0.2, 0.25, 0.4, 0.6, 1,
    ],
  },
});
const fcp = meter.createHistogram("fcp", {
  unit: "ms",
  description: "First Contentful Paint",
  advice: {
    explicitBucketBoundaries: [
      0, 600, 1200, 1800, 2400, 3000, 4000, 6000, 10000,
    ],
  },
});
const ttfb = meter.createHistogram("ttfb", {
  unit: "ms",
  description: "Time to First Byte",
  advice: {
    explicitBucketBoundaries: [0, 200, 400, 600, 800, 1200, 1800, 2500, 4000],
  },
});

function getUrlPathTemplate() {
  return window.location.pathname
    .split("?")[0]
    .replace(/\/\d+(?=\/|$)/g, "/:id");
}

export function initWebVitals() {
  onLCP((metric) =>
    lcp.record(metric.value, { "url.path_template": getUrlPathTemplate() }),
  );
  onINP(
    (metric) => {
      inp.record(metric.value, {
        "url.path_template": getUrlPathTemplate(),
        ...(metric.attribution.interactionTarget !== undefined && {
          "interaction.target": metric.attribution.interactionTarget,
        }),
        ...(metric.attribution.interactionType !== undefined && {
          "interaction.type": metric.attribution.interactionType,
        }),
      });
    },
    { reportAllChanges: true },
  );
  onCLS((metric) =>
    cls.record(metric.value, { "url.path_template": getUrlPathTemplate() }),
  );
  onTTFB((metric) =>
    ttfb.record(metric.value, { "url.path_template": getUrlPathTemplate() }),
  );
  onFCP((metric) =>
    fcp.record(metric.value, { "url.path_template": getUrlPathTemplate() }),
  );
}
