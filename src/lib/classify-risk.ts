// src/lib/classify-risk.ts

export type RiskLevel = 'green' | 'yellow' | 'red'

export interface MetricResult {
  brightnessVariance: number
  edgeDensity: number
  localContrast: number
}

export interface RiskResult {
  level: RiskLevel
  label: string
  subtitle: string
  recommendation: string
  tissueTag: 'Low' | 'Medium' | 'High'
  structuralTag: 'Stable' | 'Mildly Elevated' | 'Elevated'
  contrastTag: 'Similar to baseline' | 'Changed'
}

export function classifyRisk(metrics: MetricResult): RiskResult {
  const { brightnessVariance, edgeDensity, localContrast } = metrics

  const tissueTag: RiskResult['tissueTag'] =
    brightnessVariance < 0.2 ? 'Low' : brightnessVariance < 0.5 ? 'Medium' : 'High'

  const structuralTag: RiskResult['structuralTag'] =
    edgeDensity < 0.3 ? 'Stable' : edgeDensity < 0.6 ? 'Mildly Elevated' : 'Elevated'

  const contrastTag: RiskResult['contrastTag'] =
    Math.abs(localContrast) < 0.25 ? 'Similar to baseline' : 'Changed'

  let redFlags = 0
  let yellowFlags = 0

  if (tissueTag === 'High') redFlags++
  else if (tissueTag === 'Medium') yellowFlags++

  if (structuralTag === 'Elevated') redFlags++
  else if (structuralTag === 'Mildly Elevated') yellowFlags++

  if (contrastTag === 'Changed') yellowFlags++

  let level: RiskLevel
  if (redFlags >= 2) level = 'red'
  else if (yellowFlags >= 1) level = 'yellow'
  else level = 'green'

  const base = getBaseCopy(level)

  return {
    level,
    tissueTag,
    structuralTag,
    contrastTag,
    ...base
  }
}

function getBaseCopy(
  level: RiskLevel
): Pick<RiskResult, 'label' | 'subtitle' | 'recommendation'> {
  if (level === 'green') {
    return {
      label: 'Low Risk',
      subtitle: "Today's scan looks similar to your normal baseline.",
      recommendation:
        "Your scan looks similar to your typical pattern for this ankle. If you still feel pain or instability, follow up with your trainer, but this scan alone doesn't show strong warning signs."
    }
  }
  if (level === 'yellow') {
    return {
      label: 'Elevated Load',
      subtitle: "We're seeing changes that often track with higher training load.",
      recommendation:
        "We're seeing changes that often show up when athletes are accumulating load — long practices, tournaments, or travel. Consider dialing intensity down slightly, icing, and checking again before tomorrow's session."
    }
  }
  return {
    label: 'High Concern',
    subtitle: 'Strong shifts detected — avoid pushing through pain.',
    recommendation:
      "This scan is noticeably different from your typical pattern. Avoid pushing through pain, flag this to a trainer, and treat this as a 'listen to your body' moment, not a go-hard moment."
  }
}