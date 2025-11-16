<!-- src/routes/debug/+page.svelte -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { getAllScans, type ScanData } from '$lib/storage'
  import { ArrowLeft, Download, Trash2 } from 'lucide-svelte'
  import { goto } from '$app/navigation'

  let scans: ScanData[] = []
  let filteredScans: ScanData[] = []
  let searchTerm = ''
  let riskFilter = 'all'

  onMount(() => {
    loadScans()
  })

  function loadScans() {
    const allScans = getAllScans()
    scans = allScans.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    filteredScans = scans
  }

  function filterScans() {
    filteredScans = scans.filter(scan => {
      const matchesSearch = searchTerm === '' || 
        scan.id.includes(searchTerm) ||
        scan.timestamp.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scan.risk.level.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesRisk = riskFilter === 'all' || scan.risk.level === riskFilter
      
      return matchesSearch && matchesRisk
    })
  }

  function exportData() {
    const dataStr = JSON.stringify(filteredScans, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `athena-scan-debug-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  function clearAllData() {
    if (confirm('Are you sure you want to delete all scan data? This cannot be undone.')) {
      localStorage.removeItem('athenaScanHistory')
      loadScans()
    }
  }

  $: filterScans()
</script>

<div class="min-h-screen bg-zinc-950 text-white">
  <!-- Header -->
  <div class="border-b border-zinc-800">
    <div class="max-w-7xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button
            on:click={() => goto('/')}
            class="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <ArrowLeft class="w-5 h-5" />
          </button>
          <h1 class="text-xl font-bold">Debug View</h1>
        </div>
        <div class="flex items-center space-x-2">
          <button
            on:click={exportData}
            class="flex items-center space-x-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-sm"
          >
            <Download class="w-4 h-4" />
            <span>Export</span>
          </button>
          <button
            on:click={clearAllData}
            class="flex items-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm"
          >
            <Trash2 class="w-4 h-4" />
            <span>Clear All</span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Filters -->
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div>
        <label for="search-input" class="block text-sm font-medium text-zinc-400 mb-2">Search</label>
        <input
          id="search-input"
          type="text"
          bind:value={searchTerm}
          placeholder="Search by ID, timestamp, or risk level..."
          class="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
      <div>
        <label for="risk-filter" class="block text-sm font-medium text-zinc-400 mb-2">Risk Level Filter</label>
        <select
          id="risk-filter"
          bind:value={riskFilter}
          class="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">All Levels</option>
          <option value="green">Green</option>
          <option value="yellow">Yellow</option>
          <option value="red">Red</option>
        </select>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-zinc-800 rounded-lg p-4">
        <div class="text-2xl font-bold text-emerald-400">{scans.length}</div>
        <div class="text-sm text-zinc-400">Total Scans</div>
      </div>
      <div class="bg-zinc-800 rounded-lg p-4">
        <div class="text-2xl font-bold text-emerald-400">{filteredScans.length}</div>
        <div class="text-sm text-zinc-400">Filtered</div>
      </div>
      <div class="bg-zinc-800 rounded-lg p-4">
        <div class="text-2xl font-bold text-amber-400">
          {scans.filter(s => s.poseQuality === 'good').length}
        </div>
        <div class="text-sm text-zinc-400">Good Poses</div>
      </div>
      <div class="bg-zinc-800 rounded-lg p-4">
        <div class="text-2xl font-bold text-red-400">
          {scans.filter(s => s.poseQuality === 'poor').length}
        </div>
        <div class="text-sm text-zinc-400">Poor Poses</div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-zinc-800 border-b border-zinc-700">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">ID</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Timestamp</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Risk Level</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Metrics</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Pose Quality</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Tags</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-800">
            {#each filteredScans as scan}
              <tr class="hover:bg-zinc-800/50">
                <td class="px-4 py-3 text-sm font-mono text-zinc-300">{scan.id}</td>
                <td class="px-4 py-3 text-sm text-zinc-300">{scan.timestamp}</td>
                <td class="px-4 py-3">
                  <span 
                    class="inline-flex px-2 py-1 text-xs font-bold rounded-full"
                    class:bg-emerald-900={scan.risk.level === 'green'}
                    class:bg-amber-900={scan.risk.level === 'yellow'}
                    class:bg-red-900={scan.risk.level === 'red'}
                    class:text-emerald-300={scan.risk.level === 'green'}
                    class:text-amber-300={scan.risk.level === 'yellow'}
                    class:text-red-300={scan.risk.level === 'red'}
                  >
                    {scan.risk.level}
                  </span>
                </td>
                <td class="px-4 py-3 text-xs text-zinc-400">
                  <div>BV: {scan.metrics.brightnessVariance.toFixed(3)}</div>
                  <div>ED: {scan.metrics.edgeDensity.toFixed(3)}</div>
                  <div>LC: {scan.metrics.localContrast.toFixed(3)}</div>
                </td>
                <td class="px-4 py-3">
                  <span 
                    class="inline-flex px-2 py-1 text-xs font-bold rounded-full"
                    class:bg-emerald-900={scan.poseQuality === 'good'}
                    class:bg-amber-900={scan.poseQuality === 'ok'}
                    class:bg-red-900={scan.poseQuality === 'poor'}
                    class:text-emerald-300={scan.poseQuality === 'good'}
                    class:text-amber-300={scan.poseQuality === 'ok'}
                    class:text-red-300={scan.poseQuality === 'poor'}
                  >
                    {scan.poseQuality}
                  </span>
                </td>
                <td class="px-4 py-3 text-xs text-zinc-400">
                  <div>T: {scan.risk.tissueTag}</div>
                  <div>S: {scan.risk.structuralTag}</div>
                  <div>C: {scan.risk.contrastTag}</div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
        {#if filteredScans.length === 0}
          <div class="text-center py-8 text-zinc-500">
            No scans found matching the current filters.
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
