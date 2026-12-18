import { useRef, useEffect } from "react";

/**
 * ReleasePreview — Atmospheric preview system for expanded transmission cards.
 *
 * Preview priority:
 *   1. Looped atmospheric micro-video (best)
 *   2. Procedural image sequence with luminance drift
 *   3. Animated artwork terminal with telemetry overlays
 *   4. Waveform-reactive poster system (fallback)
 *
 * All previews autoplay silently, remain low-motion, feel atmospheric,
 * support degraded environments, and maintain cinematic restraint.
 */
export function ReleasePreview({
  previewType = "waveform_poster",
  previewAsset = null,
  title = "",
  className = "",
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  // Waveform-reactive poster system — the default/fallback preview
  // Renders a procedural atmospheric waveform visualization
  useEffect(() => {
    if (previewType !== "waveform_poster") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    let time = 0;

    function resize() {
      const rect = canvas.parentElement?.getBoundingClientRect();
      w = rect?.width || 320;
      h = rect?.height || 180;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      time += 0.008;
      ctx.clearRect(0, 0, w, h);

      // Background gradient — deep institutional atmosphere
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "rgba(8, 11, 16, 0.95)");
      bgGrad.addColorStop(0.5, "rgba(11, 15, 23, 0.92)");
      bgGrad.addColorStop(1, "rgba(6, 8, 13, 0.97)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Grid lines — institutional texture
      ctx.strokeStyle = "rgba(150, 184, 255, 0.04)";
      ctx.lineWidth = 0.5;
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Waveform layers — 3 procedural signal lines
      const lines = [
        { freq: 0.012, amp: 18, phase: 0, color: "150, 184, 255", opacity: 0.12 },
        { freq: 0.018, amp: 12, phase: 1.5, color: "150, 184, 255", opacity: 0.08 },
        { freq: 0.008, amp: 24, phase: 3.0, color: "245, 220, 168", opacity: 0.06 },
      ];

      lines.forEach((line) => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${line.color}, ${line.opacity})`;
        ctx.lineWidth = 1;
        for (let x = 0; x <= w; x += 3) {
          const y = h / 2 +
            Math.sin(x * line.freq + time * 0.6 + line.phase) * line.amp +
            Math.sin(x * 0.004 + time * 0.3) * 4;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Luminance breathing — slow atmospheric pulse
      const breathe = 0.03 + 0.015 * Math.sin(time * 0.4);
      ctx.fillStyle = `rgba(150, 184, 255, ${breathe})`;
      ctx.fillRect(0, 0, w, h);

      // Scan line — single horizontal artifact
      const scanY = (time * 15) % h;
      ctx.fillStyle = "rgba(150, 184, 255, 0.03)";
      ctx.fillRect(0, scanY, w, 1);

      animRef.current = requestAnimationFrame(draw);
    }

    resize();
    animRef.current = requestAnimationFrame(draw);

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      observer.disconnect();
    };
  }, [previewType]);

  if (previewType === "video" && previewAsset) {
    return (
      <div className={`release-preview ${className}`}>
        <video
          className="release-preview__video"
          src={previewAsset}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
        />
      </div>
    );
  }

  if (previewType === "image_sequence" && previewAsset) {
    return (
      <div className={`release-preview ${className}`}>
        <img
          className="release-preview__image"
          src={previewAsset}
          alt={`${title} preview`}
        />
      </div>
    );
  }

  // Default: waveform poster system
  return (
    <div className={`release-preview ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="release-preview__canvas" />
    </div>
  );
}