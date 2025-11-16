<!-- src/routes/+page.svelte -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { goto } from '$app/navigation'
  import { Activity, TrendingUp, Calendar, Footprints } from 'lucide-svelte'
  import { getLastScan, getTotalScanCount, getGreenDaysCount, getAllScans, initializeMockData } from '$lib/storage'
  import type { ScanData } from '$lib/storage'
  import BottomNav from '$lib/components/BottomNav.svelte'

  let lastScan: ScanData | null = null
  let totalScans = 0
  let greenDays = 0
  let weekTrend: string[] = []

  onMount(() => {
    initializeMockData()

    const scan = getLastScan()
    lastScan = scan
    totalScans = getTotalScanCount()
    greenDays = getGreenDaysCount()

    const allScans = getAllScans()
    const sorted = [...allScans].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    const last7 = sorted.slice(0, 7).reverse()
    weekTrend = last7.map((s) => s.risk?.level || 'green')
  })

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  const riskConfig: Record<
    string,
    { bg: string; badge: string; text: string; label: string }
  > = {
    green: {
      bg: 'from-emerald-50 to-emerald-100',
      badge: 'bg-emerald-500',
      text: 'text-emerald-700',
      label: 'Optimal Recovery'
    },
    yellow: {
      bg: 'from-amber-50 to-amber-100',
      badge: 'bg-amber-500',
      text: 'text-amber-700',
      label: 'Elevated Load'
    },
    red: {
      bg: 'from-rose-50 to-rose-100',
      badge: 'bg-rose-500',
      text: 'text-rose-700',
      label: 'High Risk'
    }
  }

  $: currentRiskLevel = lastScan?.risk?.level || 'green'
  $: currentRisk = riskConfig[currentRiskLevel]

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const today = new Date()
    const isToday = date.toDateString() === today.toDateString()

    if (isToday) {
      return `Today, ${date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
      })}`
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const goCapture = () => goto('/capture')
  const goHistory = () => goto('/history')
</script>

<main class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-6 py-8 pb-24">
  <div class="space-y-8">
    <header class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">
          {greeting()}, <span class="text-emerald-600">Jasmine</span>
        </h1>
        <p class="text-sm text-slate-500 mt-1">Let's keep you performing strong</p>
      </div>
      <div
        class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-lg shadow-lg"
      >
        J
      </div>
    </header>

    <div class={`bg-gradient-to-br ${currentRisk.bg} rounded-3xl p-8 shadow-lg border border-white/50`}>
      <div class="flex items-start justify-between mb-5">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <div class={`w-3 h-3 rounded-full ${currentRisk.badge} shadow-lg`}></div>
            <span class={`text-sm font-semibold ${currentRisk.text}`}>
              {currentRisk.label}
            </span>
          </div>
          <p class="text-xs text-slate-600">
            {#if lastScan}
              Last scan: {formatTime(lastScan.timestamp)}
            {:else}
              No scans yet
            {/if}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <Footprints class={`w-5 h-5 ${currentRisk.text}`} />
          <Activity class={`w-5 h-5 ${currentRisk.text}`} />
        </div>
      </div>

      {#if lastScan}
        <div class="grid grid-cols-3 gap-3 mb-5">
          <div class="bg-white/60 backdrop-blur rounded-xl p-3">
            <p class="text-xs text-slate-600 mb-1">Tissue</p>
            <p class="text-lg font-bold text-slate-900">
              {lastScan.metrics.brightnessVariance.toFixed(2)}%
            </p>
          </div>
          <div class="bg-white/60 backdrop-blur rounded-xl p-3">
            <p class="text-xs text-slate-600 mb-1">Stress</p>
            <p class="text-lg font-bold text-slate-900">
              {lastScan.metrics.edgeDensity.toFixed(2)}%
            </p>
          </div>
          <div class="bg-white/60 backdrop-blur rounded-xl p-3">
            <p class="text-xs text-slate-600 mb-1">Contrast</p>
            <p class="text-lg font-bold text-slate-900">
              {lastScan.metrics.localContrast.toFixed(2)}%
            </p>
          </div>
        </div>
      {/if}

      <div class="bg-white/60 backdrop-blur rounded-xl p-4">
        <p class="text-xs text-slate-600 mb-3 flex items-center gap-1">
          <TrendingUp class="w-3 h-3" />
          7-Day Trend
        </p>
        <div class="flex items-end justify-between gap-1.5 h-16">
          {#if weekTrend.length > 0}
            {#each weekTrend as risk, i}
              {#key i}
                {#if risk === 'green'}
                  <div class="flex-1 h-6 bg-emerald-500 rounded-sm transition-all"></div>
                {:else if risk === 'yellow'}
                  <div class="flex-1 h-10 bg-amber-500 rounded-sm transition-all"></div>
                {:else}
                  <div class="flex-1 h-16 bg-rose-500 rounded-sm transition-all"></div>
                {/if}
              {/key}
            {/each}
          {:else}
            <p class="text-xs text-slate-500 w-full text-center">No trend data yet</p>
          {/if}
        </div>
      </div>
    </div>

    <div class="space-y-3">
      <button
        class="flex items-center justify-center gap-2 w-full rounded-2xl bg-emerald-500 px-6 py-5 text-base font-semibold text-white shadow-lg hover:bg-emerald-600 transition-all active:scale-[0.98]"
        on:click={goCapture}
      >
        <Activity class="w-5 h-5" />
        New Scan
      </button>

      <button
        class="flex items-center justify-center gap-2 w-full rounded-2xl bg-white px-6 py-4 text-base font-semibold text-slate-900 shadow-md hover:shadow-lg transition-all border border-slate-200 active:scale-[0.98]"
        on:click={goHistory}
      >
        <Calendar class="w-5 h-5" />
        View History
      </button>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div class="bg-[#FAFBFC] rounded-2xl p-4 shadow-md border border-slate-100">
        <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-3">
          <Activity class="w-5 h-5 text-blue-600" />
        </div>
        <p class="text-2xl font-bold text-slate-900 mb-1">{totalScans}</p>
        <p class="text-xs text-slate-500">Total Scans</p>
      </div>

      <div class="bg-[#FAFBFC] rounded-2xl p-4 shadow-md border border-slate-100">
        <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mb-3">
          <TrendingUp class="w-5 h-5 text-emerald-600" />
        </div>
        <p class="text-2xl font-bold text-slate-900 mb-1">{greenDays}</p>
        <p class="text-xs text-slate-500">Green Days</p>
      </div>
    </div>

    <div class="text-center">
      <button class="text-sm text-slate-500 hover:text-slate-700 transition-colors">
        Settings &amp; Profile
      </button>
    </div>
  </div>

  <BottomNav />
</main>