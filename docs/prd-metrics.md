# PRD — Metrics Engine

## Purpose
Define which computed signals represent early injury markers.

## MVP Metrics (All local, JS)
1. **Brightness variance** — swelling changes shadow distribution
2. **Edge density** — skin contour becomes less defined
3. **Local contrast map** — edema reduces microcontrast
4. **Asymmetry heuristic**
5. **Frame-to-frame delta** (baseline tracking)

## Metric Output Format
```ts
interface MetricOutput {
  brightnessVariance: number;
  edgeDensity: number;
  localContrast: number;
  asymmetryScore: number;
  deltaFromBaseline: number;
}
