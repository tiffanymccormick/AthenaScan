<script lang="ts">
  import { ZoomIn, X, MoveHorizontal } from 'lucide-svelte'

  export let originalImage: string
  export let heatmapImage: string
  export let deltaPercentage: number
  export let aiCommentary: string

  let sliderPosition = 50
  let isDragging = false
  let isZoomed = false
  let scale = 1
  let position = { x: 0, y: 0 }
  let dragStart = { x: 0, y: 0 }

  let containerRef: HTMLDivElement
  let zoomedContainerRef: HTMLDivElement

  // animate slider from 50 -> 30
  setTimeout(() => {
    sliderPosition = 30
  }, 300)

  const updateSliderPosition = (clientX: number) => {
    if (!containerRef) return
    const rect = containerRef.getBoundingClientRect()
    const x = clientX - rect.left
    const percentage = (x / rect.width) * 100
    sliderPosition = Math.max(0, Math.min(100, percentage))
  }

  const handleMouseDown = (event: MouseEvent) => {
    isDragging = true
    updateSliderPosition(event.clientX)
  }

  const handleTouchStart = (event: TouchEvent) => {
    isDragging = true
    updateSliderPosition(event.touches[0].clientX)
  }

  const handleMouseMove = (event: MouseEvent) => {
    if (isDragging) updateSliderPosition(event.clientX)
  }

  const handleTouchMove = (event: TouchEvent) => {
    if (isDragging) updateSliderPosition(event.touches[0].clientX)
  }

  const handleMouseUp = () => {
    isDragging = false
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') {
      sliderPosition = Math.max(0, sliderPosition - 5)
    } else if (event.key === 'ArrowRight') {
      sliderPosition = Math.min(100, sliderPosition + 5)
    } else if (event.key === 'Home') {
      sliderPosition = 0
    } else if (event.key === 'End') {
      sliderPosition = 100
    }
  }

  // zoom drag
  const handleZoomMouseDown = (event: MouseEvent) => {
    if (event.target === event.currentTarget) return
    dragStart = { x: event.clientX - position.x, y: event.clientY - position.y }
  }

  const handleZoomMouseMove = (event: MouseEvent) => {
    if (dragStart.x !== 0 || dragStart.y !== 0) {
      position = {
        x: event.clientX - dragStart.x,
        y: event.clientY - dragStart.y
      }
    }
  }

  const handleZoomMouseUp = () => {
    dragStart = { x: 0, y: 0 }
  }

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault()
    const delta = event.deltaY > 0 ? -0.1 : 0.1
    scale = Math.max(1, Math.min(3, scale + delta))
  }

  const closeZoom = () => {
    isZoomed = false
    scale = 1
    position = { x: 0, y: 0 }
  }
</script>

<section class="space-y-4 rounded-3xl bg-white border border-slate-200 px-6 py-6 shadow-md">
  <div class="flex items-center justify-between">
    <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">
      AI View Comparison
    </h2>
    <button
      type="button"
      class="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-xs font-semibold"
      on:click={() => (isZoomed = true)}
    >
      <ZoomIn class="h-4 w-4" />
      <span>Expand</span>
    </button>
  </div>

  <div
    bind:this={containerRef}
    class="relative w-full aspect-square rounded-2xl overflow-hidden border-2 border-slate-200 shadow-lg cursor-col-resize select-none bg-slate-100"
    role="slider"
    aria-label="Image comparison slider"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={sliderPosition}
    tabindex="0"
    on:mousedown={handleMouseDown}
    on:mousemove={handleMouseMove}
    on:mouseup={handleMouseUp}
    on:mouseleave={handleMouseUp}
    on:touchstart|preventDefault={handleTouchStart}
    on:touchmove|preventDefault={handleTouchMove}
    on:touchend={handleMouseUp}
    on:keydown={handleKeyDown}
  >
    <!-- base image -->
    <div class="absolute inset-0">
      <img
        src={originalImage || '/placeholder.svg'}
        alt="Original scan"
        class="w-full h-full object-cover"
        draggable="false"
      />
    </div>

    <!-- heatmap overlay -->
    <div
      class="absolute inset-0 transition-all duration-150"
      style={`clip-path: inset(0 ${100 - sliderPosition}% 0 0);`}
    >
      <img
        src={heatmapImage || '/placeholder.svg'}
        alt="AI heatmap overlay"
        class="w-full h-full object-cover opacity-90"
        draggable="false"
      />
    </div>

    <!-- slider handle -->
    <div
      class="absolute top-0 bottom-0 w-1 bg-white/60 backdrop-blur-sm transition-all duration-150"
      style={`left: ${sliderPosition}%;`}
    >
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-11 h-11 rounded-full bg-white border-2 border-slate-900 shadow-lg hover:scale-110 transition-transform"
      >
        <MoveHorizontal class="h-5 w-5 text-slate-900" />
      </div>
    </div>

    <!-- labels -->
    <div
      class="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-sm text-xs font-bold text-white uppercase tracking-wide"
    >
      Original
    </div>
    <div
      class="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-sm text-xs font-bold text-white uppercase tracking-wide"
    >
      AI View
    </div>
  </div>

  <!-- Delta vs baseline -->
  <div class="rounded-xl bg-gradient-to-r from-slate-50 to-slate-100 px-4 py-3 border border-slate-200">
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-slate-700">Δ vs baseline</span>
      <span
        class={`text-sm font-bold ${
          deltaPercentage > 0 ? 'text-rose-600' : 'text-emerald-600'
        }`}
      >
        {deltaPercentage > 0 ? '+' : ''}{deltaPercentage}%
      </span>
    </div>
    <p class="text-xs text-slate-600 mt-1">
      {#if deltaPercentage > 10}
        Significantly elevated from your baseline
      {:else if deltaPercentage > 0}
        Slightly above your baseline
      {:else}
        Within normal range
      {/if}
    </p>
  </div>

  <!-- AI commentary -->
  <div class="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 space-y-1.5">
    <p class="text-xs font-bold text-blue-900 uppercase tracking-wide">AI Commentary</p>
    <p class="text-xs text-blue-800 leading-relaxed">
      {aiCommentary}
    </p>
  </div>
</section>

{#if isZoomed}
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Zoomed image comparison"
    tabindex="-1"
    class="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center animate-in fade-in duration-200"
    on:click={(e) => {
      if (e.target === e.currentTarget) closeZoom()
    }}
    on:keydown={(e) => {
      if (e.key === 'Escape') closeZoom()
    }}
  >
    <button
      type="button"
      class="absolute top-4 right-4 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white z-10 flex items-center justify-center"
      on:click={closeZoom}
    >
      <X class="h-6 w-6" />
    </button>

    <div
      class="absolute top-4 left-4 text-white text-sm font-medium bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full"
    >
      Pinch to zoom • Drag to pan
    </div>

    <div
      role="application"
      aria-label="Zoomable image area"
      bind:this={zoomedContainerRef}
      class="relative w-full h-full max-w-4xl max-h-4xl p-8 cursor-move select-none overflow-hidden"
      on:mousedown={handleZoomMouseDown}
      on:mousemove={handleZoomMouseMove}
      on:mouseup={handleZoomMouseUp}
      on:mouseleave={handleZoomMouseUp}
      on:wheel|preventDefault={handleWheel}
    >
      <div
        class="relative w-full h-full transition-transform duration-100"
        style={`transform: translate(${position.x}px, ${position.y}px) scale(${scale});`}
      >
        <div class="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
          <!-- base image -->
          <div class="absolute inset-0">
            <img
              src={originalImage || '/placeholder.svg'}
              alt="Original scan"
              class="w-full h-full object-contain"
              draggable="false"
            />
          </div>

          <!-- heatmap overlay -->
          <div
            class="absolute inset-0 transition-all duration-150"
            style={`clip-path: inset(0 ${100 - sliderPosition}% 0 0);`}
          >
            <img
              src={heatmapImage || '/placeholder.svg'}
              alt="AI heatmap overlay"
              class="w-full h-full object-contain opacity-90"
              draggable="false"
            />
          </div>

          <!-- slider handle -->
          <div
            class="absolute top-0 bottom-0 w-1 bg-white/60 backdrop-blur-sm pointer-events-none"
            style={`left: ${sliderPosition}%;`}
          >
            <div
              class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-white border-2 border-slate-900 shadow-lg"
            >
              <MoveHorizontal class="h-5 w-5 text-slate-900" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      class="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full"
    >
      <button
        type="button"
        class="text-white font-semibold hover:text-emerald-400 transition-colors text-lg"
        on:click={() => (scale = Math.max(1, scale - 0.2))}
      >
        −
      </button>
      <span class="text-white font-semibold min-w-[60px] text-center">
        {Math.round(scale * 100)}%
      </span>
      <button
        type="button"
        class="text-white font-semibold hover:text-emerald-400 transition-colors text-lg"
        on:click={() => (scale = Math.min(3, scale + 0.2))}
      >
        +
      </button>
    </div>
  </div>
{/if}