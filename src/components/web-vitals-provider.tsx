"use client";

import { useEffect } from "react";
import { initWebVitals } from "@/lib/web-vitals";
import { initWebVitalsTraces } from "@/lib/web-vitals-traces";

export function WebVitalsProvider() {
  useEffect(() => {
    initWebVitals();
    initWebVitalsTraces();
  }, []);

  return null;
}
