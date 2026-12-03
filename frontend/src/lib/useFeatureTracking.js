import { useEffect, useRef } from "react";
import { trackFeature } from "./analytics.js";

/**
 * Counts a calculator as "used" once the visitor has changed an input from its starting values and then
 * paused for 2 s. Each distinct set of inputs is counted at most once (values themselves are never sent).
 */
export function useFeatureTracking(feature, inputs) {
  const initial = useRef(null);
  const seen = useRef(new Set());
  const key = JSON.stringify(inputs);
  useEffect(() => {
    if (initial.current === null) {
      initial.current = key;
      return;
    }
    if (key === initial.current || seen.current.has(key)) return;
    const t = setTimeout(() => {
      seen.current.add(key);
      trackFeature(feature);
    }, 2000);
    return () => clearTimeout(t);
  }, [feature, key]);
}
