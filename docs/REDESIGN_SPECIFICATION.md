# EVIDENT SIGNAL — INSTITUTIONAL REDESIGN SPECIFICATION

## Design Doctrine

### Target Emotional Posture
- **Restrained** — minimal decorative elements
- **Cinematic** — atmospheric but controlled
- **Procedural** — systematic, predictable behavior
- **Atmospheric** — mood through subtlety
- **Confident** — no over-explanation
- **Minimal** — essential elements only
- **Editorial** — publication-grade pacing
- **High-trust** — institutional stability

### Visual References
- Premium film title systems
- A24 restraint (not A24 experimentation)
- Modern music editorial design
- Institutional broadcast graphics
- Monochrome procedural interfaces
- Calm cinematic publication design

### Avoid at All Costs
- Over-animation
- Cyberpunk clichés (glitch, excessive scanlines)
- Excessive glow effects
- Unnecessary gradients
- UI theatrics
- Visual noise
- Fake complexity
- Motion overload
- Low-quality video overlays

---

## CRITICAL FAILURES TO CORRECT

### 1. HERO MEDIA FAILURE

**Current State:**
- MP4 quality damages trust
- Overwhelming visual dominance
- Muddy overlays reduce clarity
- Unstable scaling on mobile
- No graceful fallback

**Required Corrections:**

#### Technical Requirements
```css
/* Poster-first loading strategy */
- Lightweight WebP poster (prioritized)
- Video loads progressively
- Crossfade: poster → video (700ms)
- Mobile: poster-only option for bandwidth
- Reduced motion: static poster with subtle opacity shift
```

#### Visual Hierarchy
```
Priority:
1. Artist identity (text)
2. Release title
3. Single CTA: "Listen Now"
4. Atmospheric support (secondary)
```

#### Implementation Strategy
- Reduce video opacity to 15-20% (from current ~40%)
- Remove CRT scanlines, signal interference overlays
- Keep only: vignette + subtle exposure fluctuation
- Mobile: 50% opacity reduction, or poster-only
- Add `loading="lazy"` with `fetchpriority="high"` for poster

---

### 2. MOBILE ACCESSIBILITY FAILURE

**Current State:**
- No rhythm or hierarchy
- Cramped spacing
- Unsafe touch targets
- Unstable viewport behavior

**Required Corrections:**

#### Typography Scale (Mobile-First)
```css
/* Base size: 16px minimum */
--text-xs: clamp(0.75rem, 2vw, 0.875rem);   /* 12-14px */
--text-sm: clamp(0.875rem, 2.5vw, 1rem);    /* 14-16px */
--text-base: clamp(1rem, 3vw, 1.125rem);    /* 16-18px */
--text-lg: clamp(1.125rem, 3.5vw, 1.25rem); /* 18-20px */
--text-xl: clamp(1.25rem, 4vw, 1.5rem);     /* 20-24px */
--text-2xl: clamp(1.5rem, 5vw, 2rem);       /* 24-32px */
--text-3xl: clamp(2rem, 6vw, 2.5rem);       /* 32-40px */
--display: clamp(2.5rem, 8vw, 4rem);        /* 40-64px */
```

#### Spacing System
```css
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-5: 1.5rem;   /* 24px */
--space-6: 2rem;     /* 32px */
--space-8: 3rem;     /* 48px */
--space-12: 4rem;    /* 64px */
--space-16: 6rem;    /* 96px */
```

#### Touch Targets
- Minimum: 44x44px (WCAG AAA)
- Preferred: 48x48px
- Padding: minimum 12px around interactive elements

#### Viewport Stability
```css
/* Prevent layout shift */
min-height: 100vh;
min-height: 100dvh; /* Dynamic viewport for mobile browsers */
overflow-x: hidden;
contain: layout paint;
```

---

### 3. TYPOGRAPHY HIERARCHY FAILURE

**Current State:**
- Too many words
- Weak hierarchy
- Insufficient breathing room
- Excessive uppercase usage

**Required Corrections:**

#### Hierarchy Structure
```
H1: Artist Name — Display, 40-64px mobile, 64-80px desktop
H2: Section Headers — H2, 24-32px mobile, 32-40px desktop
H3: Card Titles — H3, 20-24px mobile, 24-28px desktop
Body: 16-18px base, 1.6-1.8 line height
Small: 14-16px for metadata, labels
```

#### Breathing Room Rules
```css
/* Paragraph spacing */
p + p { margin-top: 1.5rem; }

/* Section spacing */
section + section { margin-top: 4rem; }

/* Line length */
max-width: 65ch; /* optimal reading width */
```

#### Uppercase Restraint
- ONLY: Artist name, release title, section stamps
- NEVER: Body copy, long descriptions
- Letter-spacing: reduce from 0.24em to 0.08-0.12em

---

### 4. INFORMATION ARCHITECTURE FAILURE

**Current State:**
- Mythology before identity
- Multiple CTAs competing
- Equal weight to all platforms

**Required Corrections:**

#### New Hierarchy (Above the Fold)
```
1. Artist/Project Identity (H1)
2. One sentence maximum (subtitle)
3. Primary CTA: "Listen Now" (Amuse gateway)
4. Atmospheric visual (supporting, not dominant)
```

#### Secondary Content (Below the Fold)
```
Section 1: Current Release (TransmissionCard)
Section 2: Artist Identity (bio, brief)
Section 3: Track Dossier (optional, collapsible)
Section 4: Institutional Contact (footer)
```

#### Streaming Platform Strategy
```
INCORRECT:
[Spotify] [Apple Music] [YouTube] [Bandcamp] [SoundCloud]

CORRECT:
[Listen Now] → Amuse release page → User chooses platform

OR (if direct links required):
[Listen on Spotify] [Listen on Apple Music]
(2 primary platforms only, not 5-10)
```

---

## VISUAL SYSTEM SPECIFICATIONS

### Color Palette (Restrained Monochrome)

```css
:root {
  /* Backgrounds */
  --bg-primary: #0a0e14;      /* Slightly warmer than current */
  --bg-secondary: #0f151f;    /* Card backgrounds */
  --bg-tertiary: #151c29;     /* Elevated surfaces */
  
  /* Text */
  --text-primary: #e8ecf1;    /* Softer than pure white */
  --text-secondary: #9aa3b2;  /* Muted labels */
  --text-tertiary: #6b7280;   /* Metadata */
  
  /* Accents (minimal usage) */
  --accent: #7c9fd6;          /* Muted blue, not neon */
  --accent-soft: rgba(124, 159, 214, 0.12);
  
  /* Dividers */
  --line: rgba(148, 163, 184, 0.18);
  --line-strong: rgba(148, 163, 184, 0.35);
  
  /* Stamp (archival gold, reduced saturation) */
  --stamp: #d4c9a8;
}
```

### Motion System (Reduced by 60%)

```css
/* Default transitions */
--duration-fast: 150ms;
--duration-base: 240ms;
--duration-slow: 400ms;

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Animation usage */
- Fade in: opacity only, 400ms ease
- Scale: max 1.02-1.05 (not 1.1+)
- Slide: max 8-12px translation
- NO: glitch, shake, complex transforms
```

### Atmospheric Effects (Subtle, Not Dominant)

```css
/* Grain overlay — reduce opacity 70% */
.site-shell::after {
  opacity: 0.015; /* from 0.028 */
  mix-blend-mode: soft-light; /* from screen */
}

/* Glow blobs — reduce opacity 50% */
.atmosphere-blob {
  opacity: 0.08; /* from 0.15-0.18 */
  filter: blur(80px);
}

/* Vignette — subtle edge darkening only */
vignette-opacity: 0.18; /* from 0.28 */
```

---

## COMPONENT REDESIGN

### Header
```
CURRENT:
[Evident Signal / Atlantic Corridor Archive]
[VIGIL MERCER (glitch)]
[Identity] [Doctrine] [Release] [Tracks]

REDESIGN:
[VIGIL MERCER]
[Release] [Artist] [Contact]

Changes:
- Remove subtitle line
- Simplify navigation (3 items max)
- Remove glitch effect from brand
- Increase padding, reduce visual weight
```

### Hero Section
```
CURRENT:
- Full video background
- "Procedural witness" stamp
- "Atmospheric narrator. Signal archivist." (glitch)
- 3 paragraphs of copy
- Multiple labels and classifications
- "Access Transmission" CTA

REDESIGN:
- Poster-first, video secondary (20% opacity)
- "VIGIL MERCER" (H1, no glitch)
- "Truth Can't Be Drowned" (H2, release title)
- One sentence: "Four transmissions from the Atlantic corridor."
- Single CTA: "Listen Now" (links to Amuse)

Changes:
- Remove 70% of text
- Remove glitch effects
- Reduce visual layers from 10 to 3
- Single primary action
```

### Transmission Card
```
CURRENT:
- Complex telemetry headers
- Multiple status indicators
- Waveform animations
- Expand/collapse interaction

REDESIGN:
- Simplified header: Release title + year
- Single status indicator
- Subtle waveform (reduced speed)
- Keep expand interaction (works well)
- Remove excessive metadata labels

Changes:
- Reduce metadata density 50%
- Simplify visual hierarchy
- Calmer color palette
```

---

## ACCESSIBILITY REQUIREMENTS

### Contrast Ratios (WCAG AA Minimum)
```
Large text (18px+ bold, 24px+ regular): 3:1 minimum
Normal text: 4.5:1 minimum
UI components: 3:1 minimum

Current issues:
- --ink-muted on bg: 2.8:1 (FAIL)
- Needs: minimum 4.5:1

Fix:
--text-secondary: #b0b8c5 (4.6:1 on #0a0e14)
```

### Focus States
```css
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 2px;
}

/* Interactive elements */
button, a {
  min-height: 44px;
  min-width: 44px;
  padding: 0.75rem 1.5rem;
}
```

### Screen Reader Hierarchy
```html
<h1>Artist Name</h1>
<p>One sentence description</p>
<a href="#listen">Listen Now</a>

<main>
  <section aria-labelledby="release-heading">
    <h2 id="release-heading">Current Release</h2>
    ...
  </section>
  
  <section aria-labelledby="artist-heading">
    <h2 id="artist-heading">Artist</h2>
    ...
  </section>
</main>
```

---

## PERFORMANCE OPTIMIZATIONS

### Media Loading Strategy
```html
<!-- Poster: high priority -->
<link rel="preload" as="image" href="/assets/vigil-poster.webp" fetchpriority="high" />

<!-- Video: lazy, but important -->
<video preload="metadata" loading="lazy" fetchpriority="auto" />

<!-- Mobile: consider poster-only -->
<picture>
  <source media="(max-width: 767px)" srcset="poster-mobile.webp" />
  <img src="poster-desktop.webp" alt="" />
</picture>
```

### Font Loading
```html
<!-- Current: print onload pattern (good) -->
<link rel="preload" as="style" href="..." />
<link rel="stylesheet" href="..." media="print" onload="this.media='all'" />

<!-- Add: font-display swap -->
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap');
```

### CSS Optimization
```css
/* Remove unused effects */
- Remove: atmosphere-blob--amber (keep 1-2 max)
- Remove: scan-bar animation (or reduce to 1 per 60s)
- Reduce: particle count to 8 desktop, 4 mobile

/* GPU promotion */
.hero-media-video {
  transform: translateZ(0);
  will-change: opacity;
}
```

---

## IMPLEMENTATION PHASES

### Phase 1: Foundation (Priority 1)
- [ ] Update color palette
- [ ] Implement typography scale
- [ ] Fix mobile spacing
- [ ] Reduce hero video dominance
- [ ] Simplify header

### Phase 2: Content Hierarchy (Priority 2)
- [ ] Rewrite hero copy (1 sentence max)
- [ ] Consolidate CTAs (Amuse gateway)
- [ ] Remove excessive metadata labels
- [ ] Simplify transmission card headers

### Phase 3: Visual Restraint (Priority 3)
- [ ] Reduce atmosphere effects 50%
- [ ] Remove glitch effects from brand
- [ ] Simplify navigation
- [ ] Reduce animation complexity

### Phase 4: Accessibility (Priority 4)
- [ ] Fix contrast ratios
- [ ] Add reduced-motion support
- [ ] Improve focus states
- [ ] Test touch targets

### Phase 5: Performance (Priority 5)
- [ ] Optimize media loading
- [ ] Implement poster-first strategy
- [ ] Reduce CSS complexity
- [ ] Test mobile bandwidth

---

## SUCCESS METRICS

### Qualitative (5-second test)
Users should perceive:
- [ ] Trust (institutional, not experimental)
- [ ] Clarity (obvious what this is)
- [ ] Atmosphere (mood, not noise)
- [ ] Confidence (restrained, not desperate)
- [ ] Emotional coherence (calm, not chaotic)

### Quantitative
- [ ] Mobile Lighthouse score: 90+ Performance
- [ ] Mobile Lighthouse score: 100 Accessibility
- [ ] First Contentful Paint: <1.5s on 3G
- [ ] Time to Interactive: <3.5s on 3G
- [ ] Cumulative Layout Shift: <0.1

---

## DESIGN PRINCIPLES (POST ON WALL)

1. **Clarity before atmosphere** — Never sacrifice readability for mood
2. **Restraint signals confidence** — More is not more
3. **Institutional over experimental** — Trust > cleverness
4. **Mobile is the priority** — Design for 320px first
5. **One action per screen** — Decision fatigue kills conversion
6. **Silence is part of the design** — Breathing room is not wasted space
7. **Accessibility is not optional** — It's the foundation
8. **Performance is UX** — Fast is beautiful

---

## REFERENCES

### Institutional Music Sites
- Brian Eno official (enorecords.com)
- Max Richter official
- Nils Frahm official
- A24 Films (a24films.com) — tone reference

### Design Systems
- Vercel Design System (restrained, editorial)
- Linear App (calm, procedural)
- Stripe (institutional trust)

### Typography
- Space Grotesk (current, keep)
- Consider: IBM Plex Sans, Inter, Geist

---

*Last updated: June 1, 2026*
*Status: Specification complete, ready for implementation*
