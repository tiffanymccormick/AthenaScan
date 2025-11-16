export interface CameraConstraints {
  video: {
    width: { ideal: number };
    height: { ideal: number };
    facingMode: string;
  };
}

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
