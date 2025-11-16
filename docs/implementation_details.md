# AthenaScan — Implementation Details

## 1. Camera Access
- Use `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })`
- Use `<video>` for preview, capture frame via `<canvas>`
- **SSR Safety**: All camera operations in `onMount` lifecycle
- **Stream Cleanup**: Proper track stopping in `onDestroy`
- **Error Handling**: Specific error messages for permission denied, not found, not supported, already in use

## 2. Image Processing
- Use Canvas API for pixel reading
- Convert frame to ImageData
- Run metrics in JS functions

## 3. Data Persistence
- **Current**: In-memory Svelte store (`captureImage` writable store)
- **Metrics**: In-memory Svelte store (`metrics` writable store)
- **Future**: IndexedDB via `idb` library (if needed)
- **Store Structure**: `CaptureImageData` interface with imageData, dimensions, timestamp
- **Metrics Structure**: `MetricResult` interface with brightnessVariance, edgeDensity, localContrast
- Save:
  - image blob (optional)
  - numeric metrics
  - timestamp

## 3.1. Metrics Pipeline
**Complete Flow**: `capture → downscale → metrics → store → /results`

1. **Capture**: Video frame → Canvas → ImageData (full resolution)
2. **Store**: CaptureImageData stored in `captureImage` store
3. **Downscale**: 256×256 offscreen canvas for performance (65K pixels vs 3.7M)
4. **Metrics**: Three radiomics-lite functions compute on downscaled data
5. **Store**: MetricResult stored in `metrics` store
6. **Navigate**: Auto-redirect to `/results` page
7. **Display**: Results page reads both stores and shows debug UI

## 4. Routing
- SvelteKit pages:
  - `/capture`
  - `/results`
  - `/history`

## 5. Service Worker
- Cache static assets
- Offline app shell

## 6. Metric Calculation Pseudocode

```ts
// Given an ImageData object from a <canvas>
// imageData.width, imageData.height, imageData.data (RGBA array)

function computeBrightnessVariance(imageData: ImageData): number {
  const pixels = imageData.data;
  const n = pixels.length / 4;

  let sum = 0;

  // 1) Compute mean brightness
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const brightness = (r + g + b) / 3;
    sum += brightness;
  }

  const mean = sum / n;

  // 2) Compute variance
  let varianceSum = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const brightness = (r + g + b) / 3;
    const diff = brightness - mean;
    varianceSum += diff * diff;
  }

  return varianceSum / n;
}

function computeEdgeDensity(imageData: ImageData): number {
  const { width, height, data } = imageData;
  const brightness: number[] = [];

  // Build brightness array (one value per pixel)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    brightness.push((r + g + b) / 3);
  }

  const threshold = 12; // gradient threshold (tunable)
  let edgeCount = 0;

  // For each pixel, compare with right and bottom neighbor
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const idx = y * width + x;

      const current = brightness[idx];
      const right = brightness[idx + 1];
      const down = brightness[idx + width];

      const gx = Math.abs(current - right);
      const gy = Math.abs(current - down);

      if (gx + gy > threshold) {
        edgeCount++;
      }
    }
  }

  // Normalize to [0, 1]-ish range by dividing by pixel count
  const totalPixels = width * height;
  return edgeCount / totalPixels;
}

function computeLocalContrast(imageData: ImageData): number {
  const { width, height, data } = imageData;
  const brightness: number[] = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    brightness.push((r + g + b) / 3);
  }

  const windowSize = 8; // 8x8 blocks (tunable)
  let totalContrast = 0;
  let blockCount = 0;

  for (let y = 0; y <= height - windowSize; y += windowSize) {
    for (let x = 0; x <= width - windowSize; x += windowSize) {
      let minB = 255;
      let maxB = 0;

      for (let wy = 0; wy < windowSize; wy++) {
        for (let wx = 0; wx < windowSize; wx++) {
          const idx = (y + wy) * width + (x + wx);
          const bVal = brightness[idx];
          if (bVal < minB) minB = bVal;
          if (bVal > maxB) maxB = bVal;
        }
      }

      totalContrast += (maxB - minB);
      blockCount++;
    }
  }

  return blockCount > 0 ? totalContrast / blockCount : 0;
}

// High-level wrapper (MVP)
interface MetricOutput {
  brightnessVariance: number;
  edgeDensity: number;
  localContrast: number;
}

function computeMetrics(imageData: ImageData): MetricOutput {
  return {
    brightnessVariance: computeBrightnessVariance(imageData),
    edgeDensity: computeEdgeDensity(imageData),
    localContrast: computeLocalContrast(imageData)
  };
}