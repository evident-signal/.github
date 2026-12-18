# /experimental — Atmospheric Prototype Surface

**Role:** High-velocity atmospheric R&D.  
**Not:** A staging area for direct production merges.

---

## Governance Rules

- Files in this directory are **NOT** production code.
- No file here is imported by `App.jsx` or any production runtime.
- No prototype concept is promoted to production without passing Phase 2 governance filter (see below).
- Hardcoded data, Tailwind-only layouts, and exploratory structure remain isolated here.

---

## Contained Prototypes

| File | Purpose | Status |
|---|---|---|
| `vigil-atmospheric-prototype.jsx` | Alternate Evident Signal / VIGIL landing surface. Tests typography hierarchy, card choreography, spatial rhythm, interaction feel, atmospheric composition. | Research only — not integrated |

---

## Promotion Criteria (Phase 2 Governance Filter)

Before any concept from this directory enters production runtime:

1. **Performance stability** — render cost measured and acceptable
2. **Mobile survivability** — tested at 320px and 390px
3. **Reduced-motion compatibility** — `prefers-reduced-motion` verified
4. **Environmental continuity** — no conflict with HeroMedia, hero-stage, or overlay stacking
5. **Manifest coherence** — no bypass of catalog / release data governance
6. **Institutional realism preservation** — no rounded cards, demo aesthetics, or novelty-first patterns
7. **Incremental integration only** — no bulk merges

---

## Extractable Primitives Identified (From vigil-atmospheric-prototype.jsx)

Candidates awaiting governance review before production consideration:

| Pattern | Description | Production Status |
|---|---|---|
| Signal-active indicator | Pulsing dot badge with `animate-pulse` + status label | **Not in production** — candidate for `HeroMedia` or header |
| Stat/metric panel row | 4-column equal-weight metric tiles (artist, drops, signal state, upcoming) | **Not in production** — candidate for ledger section |
| Feature release card | Large 2-column feature card with upcoming release metadata + atmosphere descriptors | **Not in production** — candidate for release section expansion |
| `-translate-y-1` hover lift | Card hover lift via `translateY` | **Production uses `scale(1.035)`** — evaluate parity |
| `tracking-[0.35em]` topline labels | Dense uppercase tracking for section labels | **Already governed** in production via `topline`, `stamp` classes |
| Backdrop blur header | `backdrop-blur-sm bg-black/70` sticky header | **Already governed** in `.signal-header` |

---

## What NOT to Extract

- Rounded card corners (`rounded-3xl`, `rounded-2xl`) — incompatible with institutional realism doctrine
- Hardcoded artist/release/drop arrays — production uses manifest-driven catalog data
- Page-level section structure — production layout is governed by App.jsx
- Tailwind-only layout classes replacing custom CSS — fragments the design system
