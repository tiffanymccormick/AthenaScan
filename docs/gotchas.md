# Gotchas & Edge Cases

## Camera
- **iOS Safari Mirroring**: Front camera shows mirrored preview, use `transform: scaleX(-1)` for natural feel
- **Permission Flow**: Must be triggered by user action (button click), not on page load
- **Permission Persistence**: Once granted, persists across session but may be revoked
- **Low Light**: Reduces metric stability, consider brightness normalization
- **Camera Switching**: iOS Safari has limited camera switching capabilities
- **Stream Cleanup**: Always stop tracks in onDestroy to prevent camera indicator staying on
- **Video Constraints**: Ideal resolution may not be available, browser will find closest match
- **Android Chrome**: Different permission dialogs and camera selection behavior
- **Multiple Tabs**: Only one tab can access camera at a time (NotReadableError)

## PWA
- Safari may delay install prompt
- Reloads may require cache busting

## Metrics
- **Performance**: Downscaling to 256×256 reduces computation by ~98% (3.7M → 65K pixels)
- **Memory**: Large ImageData objects can cause crashes on older mobile devices
- **Blocking UI**: Synchronous computation acceptable for downscaled images (~10-50ms)
- **Browser Differences**: Canvas performance varies significantly between iOS Safari and Android Chrome
- **Edge Cases**: Empty/null ImageData must be handled before computation
- **Precision**: Floating point arithmetic differences across browsers can affect results
- **Thresholds**: Edge detection threshold (12) may need tuning for different lighting conditions
- Edges appear low on soft tissue → normalize thresholds

## Mobile Browser Quirks
- **iOS Safari**: Requires `playsinline` attribute for video to play inline
- **Android Chrome**: May auto-pause video when tab goes to background
- **Memory Limits**: Large ImageData objects can cause crashes on older devices
- **Orientation Changes**: Camera stream may reset on device rotation