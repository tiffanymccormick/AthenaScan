<!-- src/routes/history/+page.svelte -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { goto } from '$app/navigation'
  import { ChevronLeft } from 'lucide-svelte'
  import { classifyRisk, type RiskLevel } from '$lib/classify-risk'
  import { generateMockHeatmap } from '$lib/visualization/heatmap'
  import { getAllScans, initializeMockData } from '$lib/storage'
  import type { ScanData } from '$lib/storage'
  import BottomNav from '$lib/components/BottomNav.svelte'

  type FilterRisk = 'all' | 'green' | 'yellow' | 'red'

  let filterRisk: FilterRisk = 'all'
  let scans: (ScanData & { heatmapUrl?: string })[] = []

  onMount(() => {
    initializeMockData()
    const allScans = getAllScans()
    const sorted = [...allScans].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    scans = sorted.map((scan) => ({
      ...scan,
      heatmapUrl: generateMockHeatmap(50, 50)
    }))
  })

  $: filteredScans =
    filterRisk === 'all' ? scans : scans.filter((scan) => scan.risk?.level === filterRisk)

  const getBgClass = (level: RiskLevel): string => {
    if (level === 'green')
      return 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-2 border-emerald-600'
    if (level === 'yellow')
      return 'bg-gradient-to-br from-amber-400 to-amber-500 text-slate-900 border-2 border-amber-500'
    return 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-2 border-rose-600'
  }

  const getIcon = (level: RiskLevel): string => {
    if (level === 'green') return '✓'
    if (level === 'yellow') return '!'
    return '⚠'
  }

  const getLeftBorderClass = (level: RiskLevel): string => {
    if (level === 'green') return 'border-l-emerald-500'
    if (level === 'yellow') return 'border-l-amber-500'
    return 'border-l-rose-500'
  }

  const getRiskResult = (scan: ScanData) => scan.risk || classifyRisk(scan.metrics)

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
  }

  const goHome = () => goto('/')
  const goDetail = (id: string) => goto(`/history/${id}`)
</script>

<div class="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 pb-24">
  <div class="bg-white border-b border-slate-200 sticky top-0 z-10">
    <div class="px-6 py-5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            class="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center"
            on:click={goHome}
          >
            <ChevronLeft class="h-5 w-5" />
          </button>
          <h1 class="text-2xl font-semibold text-slate-900">Scan History</h1>
        </div>
      </div>
    </div>
  </div>

  <div class="px-6 py-8">
    <div class="grid grid-cols-4 gap-3 mb-8">
      <button
        class={filterRisk === 'all'
          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:text-white rounded-lg py-2 text-sm'
          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg py-2 text-sm'}
        on:click={() => (filterRisk = 'all')}
      >
        All
      </button>
      <button
        class={filterRisk === 'green'
          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:text-white rounded-lg py-2 text-sm'
          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg py-2 text-sm'}
        on:click={() => (filterRisk = 'green')}
      >
        Low Risk
      </button>
      <button
        class={filterRisk === 'yellow'
          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:text-white rounded-lg py-2 text-sm'
          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg py-2 text-sm'}
        on:click={() => (filterRisk = 'yellow')}
      >
        Moderate
      </button>
      <button
        class={filterRisk === 'red'
          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:text-white rounded-lg py-2 text-sm'
          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg py-2 text-sm'}
        on:click={() => (filterRisk = 'red')}
      >
        High Risk
      </button>
    </div>

    <div class="space-y-6">
      {#each filteredScans as scan (scan.id)}
        {#key scan.id}
          <div
            role="button"
            tabindex="0"
            aria-label={`View scan details for ${formatDateTime(scan.timestamp).date} at ${formatDateTime(scan.timestamp).time}`}
            class={`border-l-4 ${getLeftBorderClass(getRiskResult(scan).level as RiskLevel)} bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md`}
            on:click={() => goDetail(scan.id)}
            on:keydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                goDetail(scan.id)
              }
            }}
          >
            <div class="px-4 py-4 flex items-start gap-4">
              {#if scan.heatmapUrl}
                <div class="flex-none">
                  <div class="rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                    <img
                      src={scan.heatmapUrl}
                      alt="AI heatmap"
                      class="w-[50px] h-[50px] object-cover"
                    />
                  </div>
                </div>
              {/if}

              <div class="flex-1 min-w-0 space-y-3">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{formatDateTime(scan.timestamp).date}</p>
                    <p class="text-xs text-slate-500">{formatDateTime(scan.timestamp).time}</p>
                  </div>
                  <div
                    class={`px-3 py-1 rounded-full text-xs font-bold ${getBgClass(
                      getRiskResult(scan).level as RiskLevel
                    )}`}
                  >
                    {getIcon(getRiskResult(scan).level as RiskLevel)} {getRiskResult(scan).label}
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-2 text-center">
                  <div class="bg-blue-50 rounded-lg px-2 py-2 border border-blue-100">
                    <p
                      class="text-xs text-blue-600 font-semibold uppercase tracking-wide mb-1"
                    >
                      Tissue
                    </p>
                    <p class="text-sm font-bold text-slate-900">
                      {scan.metrics.brightnessVariance.toFixed(3)}
                    </p>
                  </div>
                  <div class="bg-purple-50 rounded-lg px-2 py-2 border border-purple-100">
                    <p
                      class="text-xs text-purple-600 font-semibold uppercase tracking-wide mb-1"
                    >
                      Stress
                    </p>
                    <p class="text-sm font-bold text-slate-900">
                      {scan.metrics.edgeDensity.toFixed(3)}
                    </p>
                  </div>
                  <div class="bg-amber-50 rounded-lg px-2 py-2 border border-amber-100">
                    <p
                      class="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1"
                    >
                      Contrast
                    </p>
                    <p class="text-sm font-bold text-slate-900">
                      {scan.metrics.localContrast.toFixed(3)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        {/key}
      {/each}
    </div>

    {#if filteredScans.length === 0}
      <div class="text-center py-12">
        <p class="text-slate-500">No scans found with the selected filter.</p>
      </div>
    {/if}
  </div>

  <BottomNav />
</div>