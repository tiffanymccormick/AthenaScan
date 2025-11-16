<!-- src/routes/capture/+page.svelte -->
<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { goto } from '$app/navigation'
  import { Camera, X, Info, Upload, AlertTriangle } from 'lucide-svelte'
  import { classifyRisk } from '$lib/classify-risk'
  import { addScan } from '$lib/storage'
  import { computeMetrics } from '$lib/metrics'
  import { estimatePoseQuality, type PoseQuality } from '$lib/utils/camera'
  import BottomNav from '$lib/components/BottomNav.svelte'

  let videoRef: HTMLVideoElement
  let canvasRef: HTMLCanvasElement
  let fileInputRef: HTMLInputElement

  let stream: MediaStream | null = null
  let isCapturing = false
  let error: string | null = null
  let isProcessing = false
  let poseQuality: PoseQuality | null = null
  let showPoseWarning = false
  let capturedImageData: ImageData | null = null

  onMount(() => {
    let mounted = true

    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }
        })

        if (mounted && videoRef) {
          videoRef.srcObject = mediaStream
          stream = mediaStream
        }
      } catch (err) {
        if (mounted) {
          error = 'Camera access denied. Please enable camera permissions.'
          console.error('[svelte] Camera error:', err)
        }
      }
    }

    startCamera()

    return () => {
      mounted = false
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  })

  onDestroy(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
    }
  })

  const captureImage = () => {
    if (!videoRef || !canvasRef) return

    isCapturing = true
    const video = videoRef
    const canvas = canvasRef
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    capturedImageData = imageData

    // Compute real metrics
    const metrics = computeMetrics({ 
      imageData, 
      width: canvas.width, 
      height: canvas.height,
      capturedAt: Date.now()
    })
    
    // Estimate pose quality
    poseQuality = estimatePoseQuality(imageData)

    const riskResult = classifyRisk(metrics)

    // Check pose quality and show warning if needed
    if (poseQuality === 'poor') {
      showPoseWarning = true
      isCapturing = false
      return
    }

    saveScanWithImage(metrics, riskResult, canvas)
  }

  const saveScanWithImage = (metrics: any, riskResult: any, canvas: HTMLCanvasElement) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const imageUrl = URL.createObjectURL(blob)
          
          const newScan = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            metrics,
            risk: riskResult,
            imageUrl,
            poseQuality: poseQuality || 'good'
          }

          addScan(newScan)
          console.log('[svelte] Saved new scan:', newScan)

          setTimeout(() => {
            goto('/results')
          }, 800)
        }
      },
      'image/jpeg',
      0.9
    )
  }

  const proceedWithPoorPose = () => {
    if (!capturedImageData || !canvasRef) return
    
    const metrics = computeMetrics({ 
      imageData: capturedImageData, 
      width: canvasRef.width, 
      height: canvasRef.height,
      capturedAt: Date.now()
    })
    const riskResult = classifyRisk(metrics)
    
    showPoseWarning = false
    saveScanWithImage(metrics, riskResult, canvasRef)
  }

  const handleFileUpload = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return

    isProcessing = true

    try {
      const img = new Image()
      img.src = URL.createObjectURL(file)
      await img.decode()

      const canvas = document.createElement('canvas')
      const maxWidth = 1024
      const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1

      canvas.width = img.naturalWidth * scale
      canvas.height = img.naturalHeight * scale

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        isProcessing = false
        return
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      
      // Compute real metrics
      const metrics = computeMetrics({ 
        imageData, 
        width: canvas.width, 
        height: canvas.height,
        capturedAt: Date.now()
      })
      
      // Estimate pose quality
      const uploadPoseQuality = estimatePoseQuality(imageData)

      const riskResult = classifyRisk(metrics)

      const imageUrl = URL.createObjectURL(file)
      const newScan = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        metrics,
        risk: riskResult,
        imageUrl,
        poseQuality: uploadPoseQuality
      }

      addScan(newScan)
      console.log('[svelte] Saved uploaded scan:', newScan)

      URL.revokeObjectURL(img.src)

      setTimeout(() => {
        goto('/results')
      }, 500)
    } catch (err) {
      console.error('[svelte] Upload error:', err)
      error = 'Failed to process image. Please try again.'
      isProcessing = false
    }
  }

  const useSampleImage = () => {
    const mockMetrics = {
      brightnessVariance: 0.342,
      edgeDensity: 0.456,
      localContrast: 0.289
    }

    const riskResult = classifyRisk(mockMetrics)

    const newScan = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      metrics: mockMetrics,
      risk: riskResult,
      imageUrl: '/sample-scan.jpg',
      poseQuality: 'good' as const
    }

    addScan(newScan)
    console.log('[svelte] Saved sample scan:', newScan)

    goto('/results')
  }

  const handleBack = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
    }
    goto('/')
  }

  const triggerUpload = () => {
    fileInputRef?.click()
  }
</script>

<div class="min-h-screen bg-zinc-950 flex flex-col relative overflow-hidden">
  <div class="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/60 to-transparent">
    <div class="flex items-center justify-between">
      <button
        on:click={handleBack}
        class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors opacity-60"
      >
        <X class="w-5 h-5 text-white" />
      </button>

      <button
        class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors opacity-60"
      >
        <Info class="w-5 h-5 text-white" />
      </button>
    </div>
  </div>

  <div class="flex-1 relative flex items-center justify-center bg-black">
    <!-- Guidance text -->
    <div class="absolute top-4 left-4 right-4 z-10 text-center">
      <p class="text-white/80 text-sm">
        Please position your heel and back of the ankle facing the camera, keep foot flat, leg visible, minimal rotation.
      </p>
    </div>

    {#if error}
      <div class="text-center px-6 space-y-4">
        <Camera class="w-16 h-16 text-zinc-600 mx-auto" />
        <p class="text-white text-sm">{error}</p>
        <button
          on:click={useSampleImage}
          class="bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-lg px-4 py-2 text-sm"
        >
          Use Sample Image Instead
        </button>
      </div>
    {:else}
      <div>
        <video
          bind:this={videoRef}
          autoplay
          playsinline
          muted
          class="w-full h-full object-cover"
        ></video>

        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="relative w-[280px] h-[380px] border-2 border-white rounded-2xl">
            <div class="absolute inset-0 flex items-center justify-center">
              <!-- same SVG foot guide -->
              <svg width="120" height="240" viewBox="0 0 120 240" fill="none" class="opacity-30">
                <path d="M 45 20 Q 40 80 45 140 L 55 140 Q 60 80 55 20 Z" fill="white" opacity="0.5" />
                <path d="M 65 20 Q 60 80 65 140 L 75 140 Q 80 80 75 20 Z" fill="white" opacity="0.5" />
                <ellipse cx="60" cy="150" rx="30" ry="20" fill="white" opacity="0.6" />
                <path
                  d="M 45 165 Q 40 180 35 195 L 35 210 Q 35 220 45 220 L 85 220 Q 95 220 95 210 L 95 195 Q 90 180 85 165 Z"
                  fill="white"
                  opacity="0.5"
                />
                <ellipse cx="45" cy="220" rx="8" ry="6" fill="white" opacity="0.4" />
                <ellipse cx="60" cy="222" rx="8" ry="6" fill="white" opacity="0.4" />
                <ellipse cx="75" cy="220" rx="8" ry="6" fill="white" opacity="0.4" />
              </svg>
            </div>

            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div class="w-6 h-[2px] bg-white/60 rounded-full"></div>
              <div
                class="w-[2px] h-6 bg-white/60 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              ></div>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>

  <div
    class="absolute bottom-0 left-0 right-0 z-20 pb-8 pt-12 bg-gradient-to-t from-black/90 via-black/70 to-transparent"
  >
    <div class="px-6 space-y-5">
      <div class="text-center space-y-2">
        <div class="flex flex-col items-center gap-2">
          <p class="text-sm text-white/90 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Make sure lighting is even
          </p>
          <p class="text-sm text-white/90 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Keep your foot still
          </p>
          <p class="text-sm text-white/90 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Center ankle in the frame
          </p>
        </div>
      </div>

      <div class="flex items-center justify-center gap-6">
        <button
          on:click={triggerUpload}
          disabled={isCapturing || isProcessing}
          class="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          title="Upload existing photo"
        >
          <Upload class="w-7 h-7 text-white" />
        </button>

        <button
          on:click={captureImage}
          disabled={!!error || isCapturing || isProcessing}
          class="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          <div class="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center">
            {#if isCapturing || isProcessing}
              <div class="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            {:else}
              <Camera class="w-8 h-8 text-white" />
            {/if}
          </div>
        </button>
      </div>

      <button
        on:click={useSampleImage}
        class="text-sm text-emerald-500 hover:text-emerald-400 transition-colors mx-auto block underline font-medium"
      >
        Use sample image for demo
      </button>
    </div>
  </div>

  <input
    bind:this={fileInputRef}
    type="file"
    accept="image/*"
    class="hidden"
    on:change={handleFileUpload}
  />

  <canvas bind:this={canvasRef} class="hidden"></canvas>
</div>

  <!-- Pose Quality Warning Modal -->
  {#if showPoseWarning}
    <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div class="bg-zinc-900 rounded-2xl p-6 max-w-sm w-full space-y-4">
        <div class="flex items-center space-x-3 text-amber-500">
          <AlertTriangle class="w-6 h-6" />
          <h3 class="text-lg font-semibold">Photo Angle Alert</h3>
        </div>
        
        <p class="text-zinc-300 text-sm leading-relaxed">
          Photo angle might reduce accuracy. The camera appears to be viewing from the side rather than the rear of the ankle.
        </p>
        
        <p class="text-zinc-400 text-xs">
          For best results, position your heel and back of the ankle facing the camera.
        </p>
        
        <div class="flex space-x-3 pt-2">
          <button
            on:click={() => showPoseWarning = false}
            class="flex-1 bg-zinc-800 text-zinc-300 py-2 px-4 rounded-lg hover:bg-zinc-700 transition-colors text-sm"
          >
            Retake Photo
          </button>
          <button
            on:click={proceedWithPoorPose}
            class="flex-1 bg-amber-600 text-white py-2 px-4 rounded-lg hover:bg-amber-700 transition-colors text-sm"
          >
            Proceed Anyway
          </button>
        </div>
      </div>
    </div>
  {/if}

<BottomNav />
