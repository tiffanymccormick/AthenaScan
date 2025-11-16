<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { goto } from '$app/navigation';
  import { captureImage } from '$lib/stores/capture';
  import { metrics } from '$lib/stores/metrics';
  import type { CaptureImageData } from '$lib/types/capture';
  import { getDefaultCameraConstraints, captureVideoFrame } from '$lib/utils/camera';
  import { computeMetrics } from '$lib/metrics';

  let videoElement: HTMLVideoElement;
  let canvasElement: HTMLCanvasElement;
  let stream: MediaStream | null = null;
  let isLoading = true;
  let errorMessage = '';
  let hasPermission = false;

  onMount(async () => {
    try {
      await startCamera();
      hasPermission = true;
    } catch (error) {
      console.error('Camera initialization failed:', error);
      errorMessage = getErrorMessage(error);
      isLoading = false;
    }
  });

  async function startCamera(): Promise<void> {
    try {
      const constraints = getDefaultCameraConstraints();
      stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoElement) {
        videoElement.srcObject = stream;
        await videoElement.play();
        isLoading = false;
      }
    } catch (error) {
      throw error;
    }
  }

  function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      if (error.name === 'NotAllowedError') {
        return 'Camera access denied. Please allow camera access to use this feature.';
      } else if (error.name === 'NotFoundError') {
        return 'No camera found on this device.';
      } else if (error.name === 'NotSupportedError') {
        return 'Camera not supported by your browser.';
      } else if (error.name === 'NotReadableError') {
        return 'Camera is already in use by another application.';
      }
    }
    return 'Failed to access camera. Please try again.';
  }

  async function captureImage(): Promise<void> {
    try {
      if (!videoElement || !canvasElement) {
        throw new Error('Video or canvas element not available');
      }

      // Capture the video frame
      const imageData = captureVideoFrame(videoElement, canvasElement);

      // Create capture data object
      const captureData: CaptureImageData = {
        imageData,
        width: canvasElement.width,
        height: canvasElement.height,
        capturedAt: Date.now()
      };

      // Store the captured image
      captureImage.set(captureData);

      // Compute metrics
      const metricsResult = computeMetrics(captureData);
      metrics.set(metricsResult);

      // Navigate to results page
      await goto('/results');
    } catch (error) {
      console.error('Capture failed:', error);
      errorMessage = 'Failed to capture image. Please try again.';
    }
  }

  function retryCamera(): void {
    errorMessage = '';
    isLoading = true;
    startCamera().catch((error) => {
      errorMessage = getErrorMessage(error);
      isLoading = false;
    });
  }

  onDestroy(() => {
    // Clean up camera stream
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  });
</script>

<svelte:head>
  <title>Capture - AthenaScan</title>
  <meta name="description" content="Capture foot and ankle images for analysis" />
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col">
  <!-- Header -->
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-lg mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <button 
          on:click={() => goto('/')}
          class="text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold text-gray-900">Capture Image</h1>
        <div class="w-6"></div> <!-- Spacer for centering -->
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-1 flex flex-col max-w-lg mx-auto w-full">
    {#if errorMessage}
      <!-- Error State -->
      <div class="flex-1 flex items-center justify-center p-4">
        <div class="text-center">
          <div class="mb-4">
            <svg class="w-16 h-16 mx-auto text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 class="text-lg font-semibold text-gray-900 mb-2">Camera Error</h2>
          <p class="text-gray-600 mb-4">{errorMessage}</p>
          <button 
            on:click={retryCamera}
            class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    {:else if isLoading}
      <!-- Loading State -->
      <div class="flex-1 flex items-center justify-center">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Accessing camera...</p>
        </div>
      </div>
    {:else}
      <!-- Camera View -->
      <div class="flex-1 relative bg-black">
        <!-- Video Element -->
        <video
          bind:this={videoElement}
          class="w-full h-full object-cover"
          autoplay
          playsinline
          muted
        ></video>

        <!-- Guiding Overlay -->
        <div class="absolute inset-0 pointer-events-none">
          <div class="w-full h-full flex items-center justify-center">
            <!-- Guide rectangle for ankle/foot -->
            <div class="w-64 h-48 border-2 border-white border-dashed rounded-lg opacity-60">
              <div class="text-white text-xs text-center mt-2 opacity-80">
                Position foot here
              </div>
            </div>
          </div>
        </div>

        <!-- Camera status indicator -->
        <div class="absolute top-4 left-4">
          <div class="flex items-center space-x-2 bg-red-600 px-3 py-1 rounded-full">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="text-white text-sm font-medium">LIVE</span>
          </div>
        </div>
      </div>

      <!-- Capture Button -->
      <div class="bg-white border-t border-gray-200 p-6">
        <button
          on:click={captureImage}
          class="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 active:scale-95 transition-all duration-150 flex items-center justify-center space-x-2"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Capture Image</span>
        </button>
      </div>
    {/if}
  </main>

  <!-- Hidden canvas for image processing -->
  <canvas bind:this={canvasElement} class="hidden"></canvas>
</div>

<style>
  /* Ensure proper video aspect ratio on mobile */
  video {
    transform: scaleX(-1);
  }
</style>