# PRD — Capture Flow

## Purpose
Define how users take an image of their ankle/foot.

## Requirements
- Camera permission flow
- Live camera preview
- Guiding overlay (rectangle or outline)
- Tap-to-capture button
- Capture → freeze frame → proceed to metrics engine

## Constraints
- Must work on iOS Safari and Android Chrome
- Use `getUserMedia`
- Handle permission denied gracefully

## Success Criteria
- First capture works within 3 seconds
- No weird rotations
- Works indoors with poor lighting
