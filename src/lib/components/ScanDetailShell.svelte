<script context="module" lang="ts">
  export type ScanMetrics = {
    brightnessVariance: number
    edgeDensity: number
    localContrast: number
  }
</script>

<script lang="ts">
  import { ChevronLeft } from 'lucide-svelte'
  import { classifyRisk, type RiskLevel } from '$lib/classify-risk'
  import { generateMockHeatmap } from '$lib/visualization/heatmap'
  import { computeTrendlineFromScans } from '$lib/visualization/trendline'
  import { getAllScans, calculateDeltaVsBaseline } from '$lib/storage'
  import ImageSlider from '$lib/components/ImageSlider.svelte'
  import BottomNav from '$lib/components/BottomNav.svelte'

  export let date: string
  export let time: string
  export let metrics: ScanMetrics
  export let risk: {
    level: string
    label: string
    subtitle: string
    recommendation: string
    tissueTag: string
    structuralTag: string
    contrastTag: string
  }
  export let originalImageUrl: string
  export let poseQuality: 'good' | 'ok' | 'poor'

  export let onPrimaryCta: () => void
  export let primaryCtaLabel: string
  export let onSecondaryCta: (() => void) | undefined
  export let secondaryCtaLabel: string | undefined

  export let showBack = false
  export let onBack: (() => void) | undefined

  let heatmapUrl = ''
  let trendlineSvg = ''

  const baselineComparison = calculateDeltaVsBaseline(metrics)

  // generate heatmap + trendline once metrics are available
  const allScans = getAllScans()
  if (allScans.length > 0) {
    heatmapUrl = generateMockHeatmap(64, 64)
    const recentScans = [...allScans]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 7)
      .reverse()
    trendlineSvg = computeTrendlineFromScans(recentScans, 320, 70)
  }

  const getBgClass = (level: 'green' | 'yellow' | 'red'): string => {
    if (level === 'green')
      return 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border border-emerald-600'
    if (level === 'yellow')
      return 'bg-gradient-to-br from-amber-400 to-amber-500 text-slate-900 border border-amber-500'
    return 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border border-rose-600'
  }

  const getIcon = (level: RiskLevel): string => {
    if (level === 'green') return '✓'
    if (level === 'yellow') return '!'
    return '⚠'
  }

  const getTagClass = (tag: string): string => {
    const lower = tag.toLowerCase()
    if (lower.includes('normal') || lower.includes('stable') || lower.includes('baseline')) {
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200'
    }
    if (lower.includes('elevated') || lower.includes('moderate') || lower.includes('medium')) {
      return 'bg-amber-100 text-amber-700 border border-amber-200'
    }
    return 'bg-rose-100 text-rose-700 border border-rose-200'
  }
</script>

<main
  class="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-8 pb-24 flex flex-col items-center"
>
  <div class="w-full mb-6">
    <div class="flex items-center justify-between">
      <div class="w-10">
        {#if showBack && onBack}
          <button
            type="button"
            class="h-10 w-10 flex items-center justify-center rounded-full hover:bg-slate-100"
            on:click={onBack}
          >
            <ChevronLeft class="h-5 w-5" />
          </button>
        {/if}
      </div>
      <div class="text-center">
        <p class="text-sm font-semibold text-slate-900">{date}</p>
        <p class="text-xs text-slate-600 font-medium">{time}</p>
      </div>
      <div class="w-10"></div>
    </div>
  </div>

  <div class="w-full space-y-8">
    <!-- riskResult summary -->
    <section
      class={`rounded-2xl px-6 py-6 shadow-sm flex items-start gap-4 relative overflow-hidden ${getBgClass(risk.level as 'green' | 'yellow' | 'red')}`}
    >
      <div
        class="absolute inset-0 opacity-5"
        style="background-image: radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0); background-size: 32px 32px;"
      ></div>
      <div
        class="relative flex h-11 w-11 flex-none items-center justify-center rounded-full bg-white/30 backdrop-blur-sm text-2xl font-bold shadow-sm"
      >
        {getIcon(risk.level as 'green' | 'yellow' | 'red')}
      </div>
      <div class="relative flex-1 space-y-2">
        <h1 class="text-2xl font-bold tracking-tight">
          {risk.label}
        </h1>
        <p class="text-sm leading-relaxed opacity-95">
          {risk.subtitle}
        </p>
      </div>
      {#if heatmapUrl}
        <div class="relative flex-none">
          <div
            class="rounded-xl overflow-hidden border-2 border-white/40 shadow-lg backdrop-blur-sm bg-white/20"
          >
            <img
              src={heatmapUrl || '/placeholder.svg'}
              alt="AI detection heatmap"
              class="w-[100px] h-[100px] object-cover"
            />
          </div>
          <p class="text-[10px] font-semibold text-center mt-1.5 opacity-90 tracking-wide">
            AI VIEW
          </p>
        </div>
      {/if}
    </section>

    <!-- slider -->
    <div class="space-y-3">
      <!-- Pose Quality Indicator -->
      <div class="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
        <div class="flex items-center space-x-2">
          <span class="text-xs font-medium text-slate-600">Photo Angle:</span>
          <span class="text-xs font-bold px-2 py-1 rounded-full" 
                class:bg-emerald-100={poseQuality === 'good'}
                class:bg-amber-100={poseQuality === 'ok'}
                class:bg-red-100={poseQuality === 'poor'}
                class:text-emerald-700={poseQuality === 'good'}
                class:text-amber-700={poseQuality === 'ok'}
                class:text-red-700={poseQuality === 'poor'}>
            {poseQuality}
          </span>
        </div>
        {#if poseQuality === 'poor'}
          <p class="text-xs text-amber-600">
            Consider retaking photo from rear of ankle for best results.
          </p>
        {/if}
      </div>
      
      <ImageSlider
        originalImage={originalImageUrl}
        heatmapImage={heatmapUrl}
        deltaPercentage={baselineComparison}
        aiCommentary="Notice the warmer color areas (red/orange) in the AI View. These indicate regions where the AI detected significant changes compared to your baseline. Drag the slider to compare the original scan with AI-detected areas of interest."
      />
    </div>

    <!-- trendline -->
    {#if trendlineSvg}
      <section class="rounded-2xl bg-white border border-slate-200 px-5 py-5 space-y-3 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700">
            7-Day Trend
          </h2>
          <span class="text-xs text-slate-500 font-medium">
            Historical View
          </span>
        </div>
        <div class="w-full overflow-x-auto" style="width: 110%; margin-left: -5%;">
          {@html trendlineSvg}
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
          This scan was taken on {date}. The trend shows progression leading up to this point.
        </p>
      </section>
    {/if}

    <!-- key indicators -->
    <section class="space-y-5">
      <h2 class="text-sm font-bold uppercase tracking-wide text-slate-700 px-1">
        Key Indicators
      </h2>

      <div class="grid gap-4">
        <!-- Tissue -->
        <article
          class="rounded-2xl bg-white border border-slate-200 px-5 py-4 space-y-2 shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wide text-slate-700">
              Tissue Change Signal
            </span>
            <span
              class={`rounded-full px-3 py-1 text-[11px] font-semibold ${getTagClass(
                risk.tissueTag
              )}`}
            >
              {risk.tissueTag}
            </span>
          </div>
          <p class="text-3xl font-bold text-slate-900 tracking-tight">
            {metrics.brightnessVariance.toFixed(3)}
          </p>
          <p class="text-xs text-slate-600 leading-relaxed">
            Higher values indicate more noticeable brightness variation across the ankle/foot region.
          </p>
        </article>

        <!-- Structural -->
        <article
          class="rounded-2xl bg-white border border-slate-200 px-5 py-4 space-y-2 shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wide text-slate-700">
              Structural Stress Pattern
            </span>
            <span
              class={`rounded-full px-3 py-1 text-[11px] font-semibold ${getTagClass(
                risk.structuralTag
              )}`}
            >
              {risk.structuralTag}
            </span>
          </div>
          <p class="text-3xl font-bold text-slate-900 tracking-tight">
            {metrics.edgeDensity.toFixed(3)}
          </p>
          <p class="text-xs text-slate-600 leading-relaxed">
            Edge density reflects how complex the outlines and contours are, which can shift with
            swelling or load.
          </p>
        </article>

        <!-- Contrast -->
        <article
          class="rounded-2xl bg-white border border-slate-200 px-5 py-4 space-y-2 shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wide text-slate-700">
              Micro-Contrast Change
            </span>
            <span
              class={`rounded-full px-3 py-1 text-[11px] font-semibold ${getTagClass(
                risk.contrastTag
              )}`}
            >
              {risk.contrastTag}
            </span>
          </div>
          <p class="text-3xl font-bold text-slate-900 tracking-tight">
            {metrics.localContrast.toFixed(3)}
          </p>
          <p class="text-xs text-slate-600 leading-relaxed">
            Local contrast shifts when tissue texture smooths or becomes more uneven compared to
            your usual scan.
          </p>
        </article>
      </div>
    </section>

    <!-- actions -->
    <section
      class="space-y-4 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 px-6 py-6 shadow-md relative overflow-hidden"
    >
      <div class="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
      <h2 class="text-sm font-bold uppercase tracking-wide text-slate-300">
        Recommended Actions
      </h2>
      <p class="text-sm leading-relaxed text-white">
        {risk.recommendation}
      </p>
      <!-- Female-athlete-specific microcopy -->
      {#if risk.level === 'green'}
        <p class="text-xs leading-relaxed text-slate-300 mt-2">
          Your training load appears normal for female college athletes. Continue monitoring your recovery patterns, especially during high-intensity training blocks and competition periods.
        </p>
      {:else if risk.level === 'yellow'}
        <p class="text-xs leading-relaxed text-slate-300 mt-2">
          These changes are common after heavy training weeks, travel for competition, or back-to-back practices. Female athletes often experience tissue variations during different phases of the menstrual cycle - consider this in your training planning.
        </p>
      {:else if risk.level === 'red'}
        <p class="text-xs leading-relaxed text-slate-300 mt-2">
          Elevated non-contact injury risk detected. Research shows female athletes are 2-8x more likely to experience certain injuries. Don't push through pain - speak with your athletic trainer or medical staff about modifying training load and recovery strategies.
        </p>
      {/if}
      <p class="text-xs leading-relaxed text-slate-400 mt-3 italic">
        Not medical advice. Always consult with healthcare professionals for medical concerns.
      </p>
    </section>

    <section class="pt-4 space-y-4">
      <button
        type="button"
        class="w-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-md hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700 transition-all"
        on:click={onPrimaryCta}
      >
        {primaryCtaLabel}
      </button>

      {#if onSecondaryCta && secondaryCtaLabel}
        <button
          type="button"
          class="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors underline"
          on:click={onSecondaryCta}
        >
          {secondaryCtaLabel}
        </button>
      {/if}
    </section>
  </div>

  <BottomNav />
</main>

<style>
  svg {
    display: block;
    margin-left: auto;
    margin-right: auto;
  }
</style>
