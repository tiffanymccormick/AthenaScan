# 00 — START HERE
## AthenaScan Developer Onboarding

Welcome to AthenaScan.  
This file gives you the latest state of the project and defines what to do next.

---

# 1. Project Purpose (One-Sentence)
A mobile-first PWA that helps female college athletes detect early foot/ankle changes (swelling, asymmetry, skin texture shifts) using on-device or lightweight cloud ML.

---

# 2. Current State (MVP Phase)
- SvelteKit project scaffolded  
- PWA structure created (manifest + SW placeholder)  
- Documentation skeleton generated  
- No UI built yet  
- No ML pipeline implemented yet  
- No metrics engine implemented yet  
- No backend yet (optional)

---

# 3. Immediate Priority (Sprint 1)
### 🎯 Build the functional PWA shell
- Mobile UI layout  
- “Start Scan” → camera access  
- Capture still image  
- Mock analysis result  
- Display result  
- No real ML yet

**Deliverable:** Functional demo with fake inference.

---

# 4. Upcoming Sprints
## Sprint 2: Real Metrics & Analysis
- Radiomics-inspired feature extraction (simple versions)
- Delta-over-time tracking
- Baseline comparison

## Sprint 3: Cloud Backend (optional)
- FastAPI inference endpoint
- Lightweight vision model

---

# 5. Required Order of Work
1. Implement UI skeleton  
2. Implement camera capture  
3. Implement metrics pipeline (mock → real)  
4. Implement results screen  
5. Implement history persistence  

---

# 6. Strict Development Rules
- DOCUMENT FIRST  
- Keep PRD aligned with implementation  
- Update mental model + gotchas  
- Treat this folder (`/Docs`) as the **source of truth**

---

# 7. What NOT to work on yet
- Model training
- Native mobile build (Flutter/Swift)
- Cloud infra scaling
- Authentication

---

# 8. Next Task for You (Developer)
Implement Sprint 1:

> Build the Launch Screen + Capture Screen + Mock Analysis.

See `/Docs/prd-capture.md` for details.

---

# 9. When Lost — Check This Stack
1. START-HERE  
2. PRDs  
3. Architecture  
4. Mental Model  
5. Gotchas  
6. Quick Reference  

If still lost → ask a clarifying question.

---

# 10. Version
Updated: Initial creation (v0.1)
