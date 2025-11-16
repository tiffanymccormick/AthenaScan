export interface CameraConstraints {
  video: {
    width: { ideal: number };
    height: { ideal: number };
    facingMode: string;
  };
}

export type PoseQuality = 'good' | 'ok' | 'poor';

export const getDefaultCameraConstraints = (): CameraConstraints => ({
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: 'environment' // Use back camera on mobile
  }
});

export const captureVideoFrame = (
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement
): ImageData => {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not get canvas context');
  }

  // Set canvas dimensions to match video
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // Draw video frame to canvas
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Get image data
  return context.getImageData(0, 0, canvas.width, canvas.height);
};

/**
 * Estimate pose quality from image data
 * Uses edge orientation analysis to detect if the ankle/foot is viewed from the back vs side
 */
export function estimatePoseQuality(imageData: ImageData): PoseQuality {
  const { width, height, data } = imageData;
  const brightness: number[] = [];

  // Build brightness array
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    brightness.push((r + g + b) / 3);
  }

  // Compute gradients
  const gradients: { x: number; y: number; magnitude: number }[] = [];
  const threshold = 15;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const current = brightness[idx];
      
      const gx = brightness[idx + 1] - brightness[idx - 1];
      const gy = brightness[idx + width] - brightness[idx - width];
      
      const magnitude = Math.sqrt(gx * gx + gy * gy);
      
      if (magnitude > threshold) {
        gradients.push({ x: gx, y: gy, magnitude });
      }
    }
  }

  if (gradients.length === 0) {
    return 'poor'; // No edges detected
  }

  // Analyze gradient orientations
  const orientations = gradients.map(g => Math.atan2(g.y, g.x));
  
  // Find dominant orientation
  const histogram = new Array(36).fill(0); // 10-degree bins
  orientations.forEach(angle => {
    const bin = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * 36);
    histogram[bin]++;
  });

  const maxBin = histogram.indexOf(Math.max(...histogram));
  const dominantCount = histogram[maxBin];
  const totalEdges = gradients.length;
  const dominantRatio = dominantCount / totalEdges;

  // Check for strong vertical orientation (good for back-of-ankle view)
  const verticalBins = [8, 9, 10, 26, 27, 28]; // Near vertical angles
  const verticalCount = verticalBins.reduce((sum, bin) => sum + histogram[bin], 0);
  const verticalRatio = verticalCount / totalEdges;

  // Determine quality based on edge distribution
  if (dominantRatio > 0.4 && verticalRatio > 0.3) {
    // Strong dominant orientation with good vertical component
    return 'good';
  } else if (dominantRatio > 0.25 && verticalRatio > 0.2) {
    // Moderate structure
    return 'ok';
  } else {
    // Too scattered or horizontal (likely side view)
    return 'poor';
  }
}
