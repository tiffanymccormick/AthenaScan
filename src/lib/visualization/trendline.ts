// src/lib/visualization/trendline.ts
import type { ScanData } from '$lib/storage'

type HistoryEntry = {
  timestamp: number
  compositeScore: number
  riskLevel: 'green' | 'yellow' | 'red'
}

/**
 * Computes trendline chart showing metrics over time
 * Returns SVG markup as a string
 */
export function computeTrendline(
  history: HistoryEntry[],
  width: number = 300,
  height: number = 60
): string {
  if (history.length === 0) {
    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"></svg>`
  }

  const padding = { top: 10, right: 10, bottom: 20, left: 10 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const scores = history.map((h) => h.compositeScore)
  const minScore = Math.min(...scores)
  const maxScore = Math.max(...scores)
  const scoreRange = maxScore - minScore || 1

  const points = history.map((entry, index) => {
    const x =
      padding.left +
      (index / (history.length - 1 || 1)) * chartWidth
    const y =
      padding.top +
      chartHeight -
      ((entry.compositeScore - minScore) / scoreRange) * chartHeight
    return { x, y, ...entry }
  })

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x},${p.y}`)
    .join(' ')

  const circles = points
    .map((p) => {
      const color =
        p.riskLevel === 'green'
          ? '#10b981'
          : p.riskLevel === 'yellow'
          ? '#f59e0b'
          : '#ef4444'
      return `<circle cx="${p.x}" cy="${p.y}" r="3" fill="${color}" stroke="white" strokeWidth="1"/>`
    })
    .join('\n')

  const labels: string[] = []
  if (points.length > 0) {
    const firstDate = new Date(points[0].timestamp).toLocaleDateString(
      'en-US',
      { month: 'short', day: 'numeric' }
    )
    const lastDate = new Date(
      points[points.length - 1].timestamp
    ).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    labels.push(
      `<text x="${padding.left}" y="${
        height - 5
      }" fontSize="10" fill="#94a3b8" textAnchor="start">${firstDate}</text>`
    )
    labels.push(
      `<text x="${width - padding.right}" y="${
        height - 5
      }" fontSize="10" fill="#94a3b8" textAnchor="end">${lastDate}</text>`
    )
  }

  return `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <path d="${pathData}" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      ${circles}
      ${labels.join('\n')}
    </svg>
  `
}

export function computeTrendlineFromScans(
  scans: ScanData[],
  width: number = 300,
  height: number = 60
): string {
  const history: HistoryEntry[] = scans.map((scan) => {
    const avgScore =
      (scan.metrics.brightnessVariance +
        scan.metrics.edgeDensity +
        scan.metrics.localContrast) /
      3

    return {
      timestamp: new Date(scan.timestamp).getTime(),
      compositeScore: avgScore,
      riskLevel: scan.risk.level as 'green' | 'yellow' | 'red'
    }
  })

  history.sort((a, b) => a.timestamp - b.timestamp)

  return computeTrendline(history, width, height)
}

/**
 * Mock history data generator for demonstration
 */
export function generateMockHistory(): HistoryEntry[] {
  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000

  return [
    { timestamp: now - 6 * oneDay, compositeScore: 0.25, riskLevel: 'green' },
    { timestamp: now - 5 * oneDay, compositeScore: 0.28, riskLevel: 'green' },
    { timestamp: now - 4 * oneDay, compositeScore: 0.32, riskLevel: 'green' },
    { timestamp: now - 3 * oneDay, compositeScore: 0.45, riskLevel: 'yellow' },
    { timestamp: now - 2 * oneDay, compositeScore: 0.52, riskLevel: 'yellow' },
    { timestamp: now - 1 * oneDay, compositeScore: 0.48, riskLevel: 'yellow' },
    { timestamp: now, compositeScore: 0.42, riskLevel: 'yellow' }
  ]
}
