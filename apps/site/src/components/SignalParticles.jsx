import { useEffect, useRef } from "react";
import { useSignalEnvironment } from "./SignalEnvironment";

/**
 * SignalParticles — floating atmospheric particles rendered on a <canvas>.
 * Creates drifting luminous motes that suggest degraded signal fragments
 * drifting through the atmosphere.
 *
 * Audiovisual Memory Coherence:
 *   - Particle opacity scales with signal strength
 *   - Particle speed scales with atmospheric profile
 *   - Quiet periods (nighttime) reduce particle count
 *   - Degraded recovery states increase visual noise
 */
export function SignalParticles({
  count = 40,
  color = "150, 184, 255",
  minSize = 0.6,
  maxSize = 2.2,
  speed = 0.15,
  opacity = 0.35,
  className = "",
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const particlesRef = useRef([]);

  // Environmental state drives visual behavior
  const { telemetry, recoveryState, atmospheric } = useSignalEnvironment();

  // Derive visual modifiers from environmental state
  const signalModifier = telemetry.signalStrength; // 0.55-1.0
  const isQuietPeriod = atmospheric?.isQuietPeriod || false;
  const isDegraded = recoveryState === "DEGRADED" || recoveryState === "UNSTABLE";

  // Effective particle count: fewer during quiet periods, more during degraded
  const effectiveCount = isQuietPeriod
    ? Math.floor(count * 0.6)
    : isDegraded
      ? Math.floor(count * 1.15)
      : count;

  // Effective opacity: lower signal = dimmer particles
  const effectiveOpacity = opacity * (0.5 + signalModifier * 0.5);

  // Effective speed: quieter at night, slightly more agitated when degraded
  const effectiveSpeed = isQuietPeriod
    ? speed * 0.6
    : isDegraded
      ? speed * 1.2
      : speed;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    function resize() {
      const rect = canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
      width = rect.width;
      height = rect.height;
      canvas.width = width * (window.devicePixelRatio || 1);
      canvas.height = height * (window.devicePixelRatio || 1);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    }

    function initParticles() {
      particlesRef.current = Array.from({ length: effectiveCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: minSize + Math.random() * (maxSize - minSize),
        vx: (Math.random() - 0.5) * effectiveSpeed,
        vy: -(0.05 + Math.random() * effectiveSpeed * 0.6),
        alpha: 0.1 + Math.random() * effectiveOpacity,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.005 + Math.random() * 0.015,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const particles = particlesRef.current;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += p.pulseSpeed;

        // Wrap around
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const currentAlpha = p.alpha * (0.5 + 0.5 * Math.sin(p.pulse));
        const currentSize = p.size * (0.85 + 0.15 * Math.sin(p.pulse * 1.3));

        // Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentSize * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${currentAlpha * 0.15})`;
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${currentAlpha})`;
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
  }, [effectiveCount, color, minSize, maxSize, effectiveSpeed, effectiveOpacity]);

  return (
    <canvas
      ref={canvasRef}
      className={`signal-particles ${className}`}
      aria-hidden="true"
    />
  );
}