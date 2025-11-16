import type { CaptureImageData } from '$lib/types/capture';

export interface MetricResult {
  brightnessVariance: number;
  edgeDensity: number;
  localContrast: number;
}

/**
 * Downscale captured image to a smaller size for faster processing
 * Uses an offscreen canvas to resize the image
 */
export function downscaleImageData(capture: CaptureImageData, targetSize: number = 256): ImageData {
  // Create offscreen canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context for downscaling');
  }

  // Set target dimensions
  canvas.width = targetSize;
  canvas.height = targetSize;

  // Create temporary canvas from original ImageData
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) {
    throw new Error('Could not get temporary canvas context');
  }

  tempCanvas.width = capture.width;
  tempCanvas.height = capture.height;
  tempCtx.putImageData(capture.imageData, 0, 0);

  // Draw scaled down version
  ctx.drawImage(tempCanvas, 0, 0, capture.width, capture.height, 0, 0, targetSize, targetSize);

  // Return scaled ImageData
  return ctx.getImageData(0, 0, targetSize, targetSize);
}

/**
 * Compute brightness variance - measures how much brightness values vary across the image
 * Higher variance indicates more contrast/texture variation
 */
export function computeBrightnessVariance(imageData: ImageData): number {
  const pixels = imageData.data;
  const n = pixels.length / 4;

  let sum = 0;

  // Compute mean brightness
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const brightness = (r + g + b) / 3;
    sum += brightness;
  }

  const mean = sum / n;

  // Compute variance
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

/**
 * Compute edge density - measures how many edges are present using gradient detection
 * Higher edge density indicates more texture/structure changes
 */
export function computeEdgeDensity(imageData: ImageData): number {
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

  // Normalize to [0, 1] range by dividing by pixel count
  const totalPixels = width * height;
  return edgeCount / totalPixels;
}

/**
 * Compute local contrast - measures contrast within local windows
 * Higher local contrast indicates more texture variation in small regions
 */
export function computeLocalContrast(imageData: ImageData): number {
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

/**
 * Main metrics computation function
 * Downsizes image and computes all three metrics
 */
export function computeMetrics(capture: CaptureImageData): MetricResult {
  // Downscale for performance
  const scaledImageData = downscaleImageData(capture, 256);

  // Compute all metrics
  const brightnessVariance = computeBrightnessVariance(scaledImageData);
  const edgeDensity = computeEdgeDensity(scaledImageData);
  const localContrast = computeLocalContrast(scaledImageData);

  return {
    brightnessVariance,
    edgeDensity,
    localContrast
  };
}
