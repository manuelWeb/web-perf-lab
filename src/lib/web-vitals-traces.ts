import { context, trace, type Context } from "@opentelemetry/api";
import { ZoneContextManager } from "@opentelemetry/context-zone";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  BatchSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import {
  onCLS,
  onFCP,
  onINP,
  onLCP,
  onTTFB,
  type MetricWithAttribution,
} from "web-vitals/attribution";
import { UAParser } from "ua-parser-js";

let isInitialized = false;

function getUrlPathTemplate() {
  return window.location.pathname
    .split("?")[0]
    .replace(/\/\d+(?=\/|$)/g, "/:id");
}

function createWebVitalsContext(tracer: ReturnType<typeof trace.getTracer>) {
  const parentSpan = tracer.startSpan("web-vitals");
  const webVitalsContext: Context = trace.setSpan(context.active(), parentSpan);
  parentSpan.end();
  return webVitalsContext;
}

export function initWebVitalsTraces() {
  if (isInitialized) {
    return;
  }

  const endpoint = process.env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

  if (!endpoint) {
    console.error(
      "[web-vitals-traces] NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT is missing. Traces will not be exported.",
    );
    return;
  }

  try {
    const provider = new WebTracerProvider({
      resource: resourceFromAttributes({
        "service.name":
          process.env.NEXT_PUBLIC_OTEL_SERVICE_NAME || "web-perf-frontend",
        "service.version":
          process.env.NEXT_PUBLIC_OTEL_SERVICE_VERSION || "dev",
      }),
      spanProcessors: [
        new BatchSpanProcessor(new OTLPTraceExporter({ url: endpoint })),
      ],
    });

    provider.register({
      contextManager: new ZoneContextManager(),
    });

    const tracer = trace.getTracer("web-vitals-instrumentation");
    const webVitalsContext = createWebVitalsContext(tracer);
    const { browser, device } = new UAParser(
      window.navigator.userAgent,
    ).getResult();

    function createWebVitalsSpan(metric: MetricWithAttribution) {
      try {
        const pathTemplate = getUrlPathTemplate();
        const span = tracer.startSpan(metric.name, undefined, webVitalsContext);

        const baseAttributes: Record<string, string | number> = {
          "web_vital.name": metric.name,
          "web_vital.value": metric.value,
          "web_vital.rating": metric.rating,
          "url.path_template": pathTemplate,
          "user_agent.name": browser.name || "",
          "device.type": device.type || "desktop",
        };

        const attribution = metric.attribution;
        if (attribution) {
          if ("interactionTarget" in attribution) {
            baseAttributes["interaction.target"] =
              attribution.interactionTarget || "";
            baseAttributes["interaction.type"] =
              attribution.interactionType || "";
            baseAttributes["interaction.input_delay"] =
              attribution.inputDelay || 0;
            baseAttributes["interaction.processing_duration"] =
              attribution.processingDuration || 0;
            baseAttributes["interaction.presentation_delay"] =
              attribution.presentationDelay || 0;
          }
          if ("target" in attribution) {
            baseAttributes["lcp.target"] = attribution.target || "";
            baseAttributes["lcp.url"] = attribution.url || "";
            baseAttributes["lcp.time_to_first_byte"] =
              attribution.timeToFirstByte || 0;
            baseAttributes["lcp.resource_load_delay"] =
              attribution.resourceLoadDelay || 0;
            baseAttributes["lcp.resource_load_duration"] =
              attribution.resourceLoadDuration || 0;
            baseAttributes["lcp.element_render_delay"] =
              attribution.elementRenderDelay || 0;
          }
          if ("largestShiftTarget" in attribution) {
            baseAttributes["cls.largest_shift_target"] =
              attribution.largestShiftTarget || "";
            baseAttributes["cls.largest_shift_time"] =
              attribution.largestShiftTime || 0;
            baseAttributes["cls.largest_shift_value"] =
              attribution.largestShiftValue || 0;
          }
          if ("firstByteToFCP" in attribution) {
            baseAttributes["fcp.time_to_first_byte"] =
              attribution.timeToFirstByte || 0;
            baseAttributes["fcp.first_byte_to_fcp"] =
              attribution.firstByteToFCP || 0;
          }
          if ("waitingDuration" in attribution) {
            baseAttributes["ttfb.waiting_duration"] =
              attribution.waitingDuration || 0;
            baseAttributes["ttfb.cache_duration"] =
              attribution.cacheDuration || 0;
            baseAttributes["ttfb.dns_duration"] = attribution.dnsDuration || 0;
            baseAttributes["ttfb.connection_duration"] =
              attribution.connectionDuration || 0;
            baseAttributes["ttfb.request_duration"] =
              attribution.requestDuration || 0;
          }
        }

        span.setAttributes(baseAttributes);
        span.end();
      } catch (error) {
        console.error(
          `[web-vitals-traces] failed to create span for ${metric.name}:`,
          error,
        );
      }
    }

    onFCP(createWebVitalsSpan, { reportSoftNavs: true });
    onINP(createWebVitalsSpan, { reportSoftNavs: true });
    onTTFB(createWebVitalsSpan);
    onLCP(createWebVitalsSpan, { reportSoftNavs: true });
    onCLS(createWebVitalsSpan, { reportSoftNavs: true });

    isInitialized = true;
  } catch (error) {
    console.error("[web-vitals-traces] initialization failed:", error);
  }
}
