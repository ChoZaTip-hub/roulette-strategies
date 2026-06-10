import { useEffect } from "react";
import { ensureGtagStub } from "@/lib/gtag";

/** Ensures gtag stub exists when HTML tag is stripped (dev); production uses index.html snippet. */
export function DeferredAnalytics() {
  useEffect(() => {
    ensureGtagStub();
  }, []);

  return null;
}
