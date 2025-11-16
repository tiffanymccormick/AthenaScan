# AthenaScan Architecture

## 1. Layers
### UI Layer
- Svelte components
- Mobile layouts
- Routes: `/`, `/capture`, `/results`, `/history`

### Logic Layer
- Metrics engine
- Image processing
- Transformations and deltas

### Storage Layer
- IndexedDB for historical results

### PWA Layer
- manifest.json
- service-worker.js
- Offline shell

## 2. Data Flow
Capture → Canvas → Metrics → Result Object → Display → Save → History

## 3. Technology Choices
- SvelteKit → fastest PWA dev
- TypeScript → safer code
- IndexedDB → offline state
- Canvas API → cheap image analysis

## 4. Why This Works
- Zero-install experience → judges scan QR  
- All on-device → privacy + speed  
- Simple metrics look scientific → strong demo 