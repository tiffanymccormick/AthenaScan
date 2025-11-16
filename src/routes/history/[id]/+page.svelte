<!-- src/routes/history/[id]/+page.svelte -->
<script lang="ts">
  import type { PageData } from './$types'
  import { onMount } from 'svelte'
  import { goto } from '$app/navigation'
  import { classifyRisk } from '$lib/classify-risk'
  import { generateMockHeatmap } from '$lib/visualization/heatmap'
  import { computeTrendline, generateMockHistory } from '$lib/visualization/trendline'
  import { getScanById } from '$lib/storage'
  import type { ScanData } from '$lib/storage'
  import ScanDetailShell from '$lib/components/ScanDetailShell.svelte' // you'll port this next

  export let data: PageData
  const { id } = data

  let scan: ScanData | null = null
  let loading = true
  let heatmapUrl = ''
  let trendlineSvg = ''

  onMount(() => {
    const scanData = getScanById(id)

    if (!scanData) {
      console.log('[svelte] Scan not found:', id)
      goto('/history')
      return
    }

    console.log('[svelte] Loaded scan:', scanData)
    scan = scanData
    loading = false

    const heatmap = generateMockHeatmap(64, 64)
    heatmapUrl = heatmap

    const history = generateMockHistory()
    const trendline = computeTrendline(history, 320, 70)
    trendlineSvg = trendline
  })

  const calculateBaselineChange = (metrics: any): number => {
    const avgMetric =
      (metrics.brightnessVariance + metrics.edgeDensity + metrics.localContrast) / 3
    const mockBaseline = 0.3
    const percentChange = ((avgMetric - mockBaseline) / mockBaseline) * 100
    return Math.round(percentChange)
  }

  $: scanDate = scan ? new Date(scan.timestamp) : null
  $: dateLabel = scanDate ? scanDate.toLocaleDateString('en-CA') : ''
  $: timeLabel = scanDate
    ? scanDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : ''

  $: riskResult = scan ? classifyRisk(scan.metrics) : null
  $: baselineComparison = scan ? calculateBaselineChange(scan.metrics) : 0

  const goCapture = () => goto('/capture')
  const goHistory = () => goto('/history')
</script>

{#if loading || !scan}
  <div class="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
    <div class="text-center">
      <div class="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p class="text-slate-600">Loading scan...</p>
    </div>
  </div>
{:else}
  <ScanDetailShell
    date={dateLabel}
    time={timeLabel}
    metrics={scan.metrics}
    originalImageUrl="/ankle-foot-medical-scan.jpg"
    primaryCtaLabel="Take New Scan"
    onPrimaryCta={goCapture}
    secondaryCtaLabel="Back to History"
    onSecondaryCta={goHistory}
    showBack={true}
    onBack={goHistory}
  />
{/if}
