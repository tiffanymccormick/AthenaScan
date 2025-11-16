<script lang="ts">
  import { goto } from '$app/navigation';
  import { captureImage } from '$lib/stores/capture';
  import { metrics } from '$lib/stores/metrics';

  $: hasCaptureData = $captureImage !== null;
  $: hasMetricsData = $metrics !== null;
  $: isReady = hasCaptureData && hasMetricsData;
</script>

<svelte:head>
  <title>Results - AthenaScan</title>
  <meta name="description" content="View your foot and ankle scan results" />
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-lg mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <button 
          on:click={() => goto('/capture')}
          class="text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold text-gray-900">Scan Results</h1>
        <div class="w-6"></div> <!-- Spacer for centering -->
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-1 max-w-lg mx-auto w-full p-4">
    {#if !isReady}
      <!-- No Data State -->
      <div class="flex items-center justify-center min-h-[60vh]">
        <div class="text-center">
          <div class="mb-6">
            <svg class="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-gray-900 mb-2">No Scan Yet</h2>
          <p class="text-gray-600 mb-6">Take a photo to see your analysis results</p>
          <button 
            on:click={() => goto('/capture')}
            class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Start Scan</span>
          </button>
        </div>
      </div>
    {:else}
      <!-- Results Display -->
      <div class="space-y-6">
        <!-- Scan Info -->
        <div class="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900 mb-3">Scan Information</h2>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-600">Captured:</span>
              <span class="text-gray-900">
                {new Date($captureImage.capturedAt).toLocaleString()}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Dimensions:</span>
              <span class="text-gray-900">
                {$captureImage.width} × {$captureImage.height}
              </span>
            </div>
          </div>
        </div>

        <!-- Metrics Debug UI -->
        <div class="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900 mb-3">Analysis Results</h2>
          <div class="space-y-4">
            <div class="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div class="text-sm font-medium text-blue-900 mb-1">Brightness Variance</div>
              <div class="text-2xl font-bold text-blue-600">
                {$metrics.brightnessVariance.toFixed(2)}
              </div>
              <div class="text-xs text-blue-700 mt-1">
                Measures brightness variation across the image
              </div>
            </div>

            <div class="p-3 bg-green-50 rounded-lg border border-green-200">
              <div class="text-sm font-medium text-green-900 mb-1">Edge Density</div>
              <div class="text-2xl font-bold text-green-600">
                {$metrics.edgeDensity.toFixed(4)}
              </div>
              <div class="text-xs text-green-700 mt-1">
                Detects texture and structural changes
              </div>
            </div>

            <div class="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <div class="text-sm font-medium text-purple-900 mb-1">Local Contrast</div>
              <div class="text-2xl font-bold text-purple-600">
                {$metrics.localContrast.toFixed(2)}
              </div>
              <div class="text-xs text-purple-700 mt-1">
                Measures contrast in small regions
              </div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex space-x-3">
          <button 
            on:click={() => goto('/capture')}
            class="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            New Scan
          </button>
          <button 
            on:click={() => goto('/history')}
            class="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            View History
          </button>
        </div>
      </div>
    {/if}
  </main>
</div>