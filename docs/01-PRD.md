# AthenaScan — Master PRD
## Product Requirements Document

---

# 1. Vision
Female athletes are historically understudied and undersupported in sports medicine.  
AthenaScan provides early, accessible wellness insights by turning a phone into a portable biomechanical observatory.

---

# 2. Problem
Female college athletes:
- Experience overlooked injuries  
- Have limited access to full medical evaluation during travel  
- Rarely receive early imaging or swelling measurement  
- Need objective tracking, not self-reported pain scales  

---

# 3. Solution
A phone-based PWA that:
1. Captures foot/ankle images  
2. Extracts physical biomarkers (radiomics-inspired)  
3. Tracks changes over time  
4. Gives athletes immediate wellness feedback  

---

# 4. Core Features (MVP)
### 1. Camera Capture
- Live camera preview
- Auto-fit guide overlay
- Tap to capture still frame

See `/Docs/prd-capture.md`.

### 2. Metrics Engine
- Brightness distribution  
- Local texture uniformity  
- Edge sharpness  
- Asymmetry indicators  
- Delta from baseline  

See `/Docs/prd-metrics.md`.

### 3. Results Screen
- Display computed metrics  
- Visual overlays  
- Risk scoring (simple formula)  
- Explanation text  

See `/Docs/prd-results.md`.

### 4. History
- Per-day comparison  
- Graph of metric changes  
- Stored locally in IndexedDB  

See `/Docs/prd-history.md`.

---

# 5. Non-Functional Requirements
### Performance
- Loads in < 3 seconds  
- Mobile-first layout  
- Instant camera load  

### Privacy
- All processing local unless optional server enabled  
- No identifiable data stored  
- Clear warnings for sensitive data  

### Reliability
- Works offline  
- Graceful fallback if camera unavailable  

---

# 6. User Flow
Launch → Start Scan → Camera → Capture → Analysis → Result → Save → History  

---

# 7. Success Metrics
- Demo appears fluid and polished  
- Judges can test instantly by scanning QR  
- Works on both iOS/Android  
- PWA install works  

---

# 8. Future Scope
- Full radiomics  
- ML detection model  
- Baseline auto-establishment  
- Coach dashboard  

---

# 9. Version
v0.1 Initial PRD
