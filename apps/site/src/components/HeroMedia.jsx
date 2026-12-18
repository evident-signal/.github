import { useEffect, useRef, useState } from "react";

const HERO_POSTER = "/assets/vigil-poster.webp";

const VIDEO_SOURCES = {
  desktopMp4: "/assets/vigil-transmission-desktop.mp4",
  mobileMp4: "/assets/vigil-transmission-mobile.mp4"
};

/**
 * HeroMedia — Cinematic Environmental Signal Environment
 *
 * Institutional restraint edition:
 * - Poster-first loading (lightweight WebP)
 * - Video at 20% opacity (supporting, not dominant)
 * - Removed: CRT scanlines, signal interference, excessive effects
 * - Kept: subtle vignette, minimal exposure fluctuation
 * - Mobile: reduced particles, bandwidth-aware
 * - Reduced motion: static poster with opacity transition
 */
export function HeroMedia() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  // ── Foreground haze particle system ──────────────────────────────────────
  // Drifting particulate field creating depth-of-field separation.
  // Particles are slow, large, and very low opacity — atmospheric haze,
  // not confetti. GPU-safe: simple fills, capped count, mobile-reduced.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    let w = 0, h = 0;
    // Reduce particle count on mobile for GPU safety
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const PARTICLE_COUNT = isMobile ? 8 : 18;
    const particles = [];

    function resize() {
      const rect = canvas.parentElement?.getBoundingClientRect();
      w = rect?.width || window.innerWidth;
      h = rect?.height || window.innerHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 30 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 0.08,
          vy: -(0.01 + Math.random() * 0.04),
          alpha: 0.008 + Math.random() * 0.018,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.002 + Math.random() * 0.004,
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.phaseSpeed;

        if (p.y < -p.radius * 2) { p.y = h + p.radius; p.x = Math.random() * w; }
        if (p.x < -p.radius * 2) p.x = w + p.radius;
        if (p.x > w + p.radius * 2) p.x = -p.radius;

        const breathe = 0.7 + 0.3 * Math.sin(p.phase);
        const currentAlpha = p.alpha * breathe;
        const currentRadius = p.radius * (0.9 + 0.1 * Math.sin(p.phase * 0.7));

        // Outer glow — simple filled circle, much cheaper than radial gradient
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(160, 185, 210, ${currentAlpha * 0.3})`;
        ctx.fill();

        // Inner core — slightly brighter, smaller
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 200, 220, ${currentAlpha * 0.6})`;
        ctx.fill();
      }
      animRef.current = requestAnimationFrame(draw);
    }

    resize();
    initParticles();
    draw();

    const onResize = () => { resize(); initParticles(); };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // ── Video playback ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!videoRef.current) return;
    const attemptPlayback = async () => {
      try { await videoRef.current.play(); } catch {}
    };
    attemptPlayback();
  }, []);

  return (
    <div ref={containerRef} className="hero-media" aria-hidden="true">
      {/* Layer 0: Cinematic footage — poster-first, video at 20% opacity */}
      <video
        ref={videoRef}
        className={`hero-media-video${videoReady ? " is-ready" : ""}`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={HERO_POSTER}
        disablePictureInPicture
        disableRemotePlayback
        onLoadedData={() => setVideoReady(true)}
      >
        <source
          src={VIDEO_SOURCES.mobileMp4}
          media="(max-width: 767px)"
          type='video/mp4; codecs="avc1.64001F"'
        />
        <source
          src={VIDEO_SOURCES.desktopMp4}
          media="(min-width: 768px)"
          type='video/mp4; codecs="avc1.640028"'
        />
      </video>

      {/* Layer 1: Subtle vignette — edge darkening only */}
      <div className="hero-media-overlay hero-media-overlay-vignette" />

      {/* Layer 2: Minimal atmospheric drift — very subtle luminance shift */}
      <div className="hero-media-overlay hero-media-overlay-drift" />

      {/* Layer 3: Foreground haze particles — reduced count, minimal opacity */}
      <canvas
        ref={canvasRef}
        className="hero-media-overlay hero-media-overlay-haze-canvas"
      />
    </div>
  );
}