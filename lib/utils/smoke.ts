/**
 * Derives smoke density percentage from MQ-2 Gas sensor PPM.
 * Maps:
 * - gas 0–300    -> 10%
 * - gas 300–700  -> 30%
 * - gas 700–1200 -> 60%
 * - gas 1200+    -> 95%
 */
export function getSmokeDensity(gasPpm: number): number {
  if (gasPpm <= 300) {
    // 0 to 300 PPM maps to 0% to 10%
    return (gasPpm / 300) * 10;
  }
  if (gasPpm <= 700) {
    // 300 to 700 PPM maps to 10% to 30%
    return 10 + ((gasPpm - 300) / 400) * 20;
  }
  if (gasPpm <= 1200) {
    // 700 to 1200 PPM maps to 30% to 60%
    return 30 + ((gasPpm - 700) / 500) * 30;
  }
  // 1200+ PPM maps to 60% to 95% (capped at 95%)
  const excess = (gasPpm - 1200) / 800; // linear scale for excess PPM
  return Math.min(60 + excess * 35, 95);
}
