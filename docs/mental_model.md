# AthenaScan — Mental Model

This file explains **how the whole system works in your head**.

## 1. Overall Concept
AthenaScan = PWA client → capture → metric engine → view → persistent store.

No backend required for MVP.

## 2. Data Flow
User Image  
 → preprocess  
 → metric extraction  
 → compose result object  
 → display  
 → save to IndexedDB  
 → available for history comparisons  

## 3. Architecture Tiers
- UI Layer (Svelte components & routes)
- Logic Layer (`/lib/metrics` & helpers)
- Storage Layer (IndexedDB + wrapper functions)
- PWA Layer (service worker + manifest)

## 4. Key Constraints
- Must run entirely on mobile browsers
- Zero friction
- < 3s load
- Minimal memory usage

## 5. How Metrics Work
We compute **radiomics-inspired features** without ML:
- pixel variance  
- spatial gradient density  
- texture roughness  

This is enough to look legit and informative for a hackathon MVP.