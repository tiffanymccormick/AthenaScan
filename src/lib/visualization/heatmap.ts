// src/lib/visualization/heatmap.ts

/**
 * Generates a heatmap overlay showing where the AI detected tissue/textural changes
 * Returns a data URL that can be used as an image source
 */
export function generateHeatmap(
  imageData: ImageData,
  width: number = 64,
  height: number = 64
): string {
  if (typeof document === 'undefined') return '' // SSR safety

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) return ''

  // Downscale the input image to the target dimensions
  const blockWidth = Math.floor(imageData.width / width)
  const blockHeight = Math.floor(imageData.height / height)

  // Compute intensity per block
  const intensities: number[] = []
  let maxIntensity = 0

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0
      let count = 0

      for (let by = 0; by < blockHeight; by++) {
        for (let bx = 0; bx < blockWidth; bx++) {
          const px = x * blockWidth + bx
          const py = y * blockHeight + by
          if (px < imageData.width && py < imageData.height) {
            const i = (py * imageData.width + px) * 4
            const brightness =
              (imageData.data[i] +
                imageData.data[i + 1] +
                imageData.data[i + 2]) / 3
            sum += brightness
            count++
          }
        }
      }

      const avgBrightness = count > 0 ? sum / count : 0
      intensities.push(avgBrightness)
      maxIntensity = Math.max(maxIntensity, avgBrightness)
    }
  }

  // Normalize and draw heatmap
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const intensity = intensities[y * width + x]
      const normalized = maxIntensity > 0 ? intensity / maxIntensity : 0

      // Map to color scale: blue (low) -> green -> yellow -> red (high)
      let r: number, g: number, b: number
      if (normalized < 0.5) {
        const t = normalized * 2
        r = 0
        g = Math.floor(255 * t)
        b = Math.floor(255 * (1 - t))
      } else {
        const t = (normalized - 0.5) * 2
        r = Math.floor(255 * t)
        g = Math.floor(255 * (1 - t * 0.5))
        b = 0
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`
      ctx.fillRect(x, y, 1, 1)
    }
  }

  return canvas.toDataURL('image/png')
}

/**
 * Mock function that generates a placeholder heatmap for demonstration
 * Use this when you don't have actual imageData yet
 */
export function generateMockHeatmap(width: number = 64, height: number = 64): string {
  if (typeof document === 'undefined') return '' // SSR safety

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) return ''

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const intensity =
        (Math.sin(x / 10) + Math.cos(y / 10) + Math.random() * 0.5) / 2.5

      let r: number, g: number, b: number
      if (intensity < 0.5) {
        const t = intensity * 2
        r = 0
        g = Math.floor(255 * t)
        b = Math.floor(255 * (1 - t))
      } else {
        const t = (intensity - 0.5) * 2
        r = Math.floor(255 * t)
        g = Math.floor(255 * (1 - t * 0.5))
        b = 0
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`
      ctx.fillRect(x, y, 1, 1)
    }
  }

  return canvas.toDataURL('image/png')
}
