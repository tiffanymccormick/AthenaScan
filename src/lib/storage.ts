// src/lib/storage.ts
import { browser } from '$app/environment'
import type { RiskLevel } from '$lib/classify-risk'

export interface ScanMetrics {
  brightnessVariance: number
  edgeDensity: number
  localContrast: number
}

export interface ScanData {
  id: string
  timestamp: string
  metrics: ScanMetrics
  risk: {
    level: string
    label: string
    subtitle: string
    recommendation: string
    tissueTag: string
    structuralTag: string
    contrastTag: string
  }
  imageUrl: string
  poseQuality: 'good' | 'ok' | 'poor'
}

const STORAGE_KEY = 'athenaScanHistory'

export function getAllScans(): ScanData[] {
  if (!browser) return []

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    return JSON.parse(data) as ScanData[]
  } catch (error) {
    console.error('[v0] Error reading scan history:', error)
    return []
  }
}

export function getLastScan(): ScanData | null {
  const scans = getAllScans()
  if (scans.length === 0) return null

  const sorted = [...scans].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  return sorted[0]
}

export function getScanById(id: string): ScanData | null {
  const scans = getAllScans()
  return scans.find((scan) => scan.id === id) || null
}

export function addScan(scan: ScanData): void {
  if (!browser) return

  try {
    const scans = getAllScans()
    scans.push(scan)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scans))
  } catch (error) {
    console.error('[v0] Error saving scan:', error)
  }
}

export function getBaselineScan(): ScanData | null {
  const scans = getAllScans()
  if (scans.length === 0) return null

  const sorted = [...scans].sort(
    (a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )

  return sorted[0]
}

export function calculateDeltaVsBaseline(
  currentMetrics: ScanData['metrics']
): number {
  const baseline = getBaselineScan()
  if (!baseline) return 0

  const currentAvg =
    (currentMetrics.brightnessVariance +
      currentMetrics.edgeDensity +
      currentMetrics.localContrast) /
    3
  const baselineAvg =
    (baseline.metrics.brightnessVariance +
      baseline.metrics.edgeDensity +
      baseline.metrics.localContrast) /
    3

  const percentChange = ((currentAvg - baselineAvg) / baselineAvg) * 100
  return Math.round(percentChange)
}

export function getTotalScanCount(): number {
  return getAllScans().length
}

export function getGreenDaysCount(): number {
  const scans = getAllScans()
  return scans.filter((scan) => scan.risk.level === 'green').length
}

export function initializeMockData(): void {
  if (!browser) return

  const existing = getAllScans()
  if (existing.length > 0) return

  const mockScans: ScanData[] = [
    {
      id: '1',
      timestamp: '2024-01-15T09:30:00',
      metrics: {
        brightnessVariance: 0.342,
        edgeDensity: 0.456,
        localContrast: 0.289
      },
      risk: {
        level: 'green',
        label: 'Low risk',
        subtitle: 'No significant changes detected',
        recommendation: 'Continue normal training and monitoring',
        tissueTag: 'Low',
        structuralTag: 'Stable',
        contrastTag: 'Similar to baseline'
      },
      imageUrl: '/mock-scan-1.jpg',
      poseQuality: 'good'
    },
    {
      id: '2',
      timestamp: '2024-01-14T18:15:00',
      metrics: {
        brightnessVariance: 0.487,
        edgeDensity: 0.523,
        localContrast: 0.412
      },
      risk: {
        level: 'yellow',
        label: 'Moderate risk',
        subtitle: 'Some changes detected',
        recommendation: 'Consider reduced training intensity and monitor closely',
        tissueTag: 'Medium',
        structuralTag: 'Mildly Elevated',
        contrastTag: 'Changed'
      },
      imageUrl: '/mock-scan-2.jpg',
      poseQuality: 'ok'
    },
    {
      id: '3',
      timestamp: '2024-01-13T12:00:00',
      metrics: {
        brightnessVariance: 0.298,
        edgeDensity: 0.401,
        localContrast: 0.267
      },
      risk: {
        level: 'green',
        label: 'Low risk',
        subtitle: 'No significant changes detected',
        recommendation: 'Continue normal training and monitoring',
        tissueTag: 'Low',
        structuralTag: 'Stable',
        contrastTag: 'Similar to baseline'
      },
      imageUrl: '/mock-scan-3.jpg',
      poseQuality: 'good'
    },
    {
      id: '4',
      timestamp: '2024-01-10T08:45:00',
      metrics: {
        brightnessVariance: 0.734,
        edgeDensity: 0.812,
        localContrast: 0.698
      },
      risk: {
        level: 'red',
        label: 'High risk',
        subtitle: 'Significant changes detected',
        recommendation: 'Rest and consult with medical staff',
        tissueTag: 'High',
        structuralTag: 'Elevated',
        contrastTag: 'Changed'
      },
      imageUrl: '/mock-scan-4.jpg',
      poseQuality: 'poor'
    },
    {
      id: '5',
      timestamp: '2024-01-08T16:20:00',
      metrics: {
        brightnessVariance: 0.321,
        edgeDensity: 0.398,
        localContrast: 0.278
      },
      risk: {
        level: 'green',
        label: 'Low risk',
        subtitle: 'No significant changes detected',
        recommendation: 'Continue normal training and monitoring',
        tissueTag: 'Low',
        structuralTag: 'Stable',
        contrastTag: 'Similar to baseline'
      },
      imageUrl: '/mock-scan-5.jpg',
      poseQuality: 'good'
    },
    {
      id: '6',
      timestamp: '2024-01-06T07:00:00',
      metrics: {
        brightnessVariance: 0.321,
        edgeDensity: 0.398,
        localContrast: 0.278
      },
      risk: {
        level: 'green',
        label: 'Low risk',
        subtitle: 'No significant changes detected',
        recommendation: 'Continue normal training and monitoring',
        tissueTag: 'Low',
        structuralTag: 'Stable',
        contrastTag: 'Similar to baseline'
      },
      imageUrl: '/mock-scan-6.jpg',
      poseQuality: 'good'
    }
  ]

  localStorage.setItem(STORAGE_KEY, JSON.stringify(mockScans))
}