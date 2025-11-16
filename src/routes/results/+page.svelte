<!-- src/routes/results/+page.svelte -->
<script lang="ts">
  import ScanDetailShell from '$lib/components/ScanDetailShell.svelte';
  import { getLastScan, type ScanData } from '$lib/storage';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';
  import { onMount } from 'svelte';

  let lastScan: ScanData | null = null;
  let metrics: any = null;
  let timestamp: string = '';
  let poseQuality: 'good' | 'ok' | 'poor' | '' = '';
  let date: string = '';
  let time: string = '';

  onMount(() => {
    lastScan = getLastScan();
    if (!lastScan && browser) {
      goto('/');
    } else if (lastScan) {
      metrics = lastScan.metrics;
      timestamp = lastScan.timestamp;
      poseQuality = lastScan.poseQuality;
      date = new Date(timestamp).toLocaleDateString('en-CA');
      time = new Date(timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
  });

  const handleNewScan = () => {
    if (browser) goto('/capture');
  };
  const handleViewHistory = () => {
    if (browser) goto('/history');
  };
</script>

{#if lastScan}
  <ScanDetailShell
    {date}
    {time}
    metrics={metrics}
    risk={lastScan.risk}
    originalImageUrl={lastScan.imageUrl}
    poseQuality={poseQuality || 'good'}
    primaryCtaLabel="Take New Scan"
    onPrimaryCta={handleNewScan}
    secondaryCtaLabel="View Scan History"
    onSecondaryCta={handleViewHistory}
    showBack={false}
    onBack={handleViewHistory}
  />
{:else}
  <div class="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
    <div class="text-center">
      <p class="text-slate-600">No scan data available.</p>
      <button
        class="mt-4 px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        on:click={() => goto('/')}
      >
        Go Home
      </button>
    </div>
  </div>
{/if}