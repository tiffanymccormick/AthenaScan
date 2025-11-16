import { writable } from 'svelte/store';
import type { CaptureImageData } from '$lib/types/capture';

export const captureImage = writable<CaptureImageData | null>(null);
