import { writable } from 'svelte/store';
import type { MetricResult } from '$lib/metrics';

export const metrics = writable<MetricResult | null>(null);
