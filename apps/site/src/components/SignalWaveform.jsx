import { useEffect, useRef } from "react";
import { useSignalEnvironment } from "./SignalEnvironment";

/**
 * SignalWaveform — animated SVG waveform that simulates a signal transmission line.
 * Uses multiple layered sine waves with varying frequencies and amplitudes
 * to create a procedural, atmospheric signal visualization.
 *
 * Audiovisual Memory Coherence:
 *   - Waveform amplitude scales with signal strength
 *   - Degraded states increase visual noise/jitter
 *   - Quiet periods slow the waveform cadence
 */
export function SignalWaveform({
  lines = 3,
  color = "150, 184, 255",
  height = 60,
  className = "",
  speed = 1,
}) {
  const svgRef = useRef(null);
  const frameRef = useRef(null);
  const timeRef = useRef(0);

  // Environmental state drives waveform behavior
  const { telemetry, recoveryState, atmospheric } = useSignalEnvironment();

  // Derive visual modifiers from environmental state
  const signalModifier = telemetry.signalStrength;
  const isQuietPeriod = atmospheric?.isQuietPeriod || false;
  const isDegraded = recoveryState === "DEGRADED" || recoveryState === "UNSTABLE";

  // Effective speed: slower at night, slightly faster when degraded
  const effectiveSpeed = isQuietPeriod ? speed * 0.6 : isDegraded ? speed * 1.15 : speed;

  // Amplitude modifier: lower signal = flatter waveform
  const amplitudeModifier = 0.4 + signalModifier * 0.6;

  // Noise modifier: degraded states add jitter
  const noiseModifier = isDegraded ? 2.5 : 1.0;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const paths = svg.querySelectorAll(".waveform-path");
    let lastTime = performance.now();

    function animate(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      timeRef.current += dt * effectiveSpeed;

      const t = timeRef.current;

      paths.forEach((path, i) => {
        const freq1 = 0.015 + i * 0.008;
        const freq2 = 0.008 + i * 0.004;
        const amp1 = (12 + i * 6) * amplitudeModifier;
        const amp2 = (6 + i * 3) * amplitudeModifier;
        const phase = i * 1.2 + t * (0.8 + i * 0.3);
        const yCenter = height / 2 + (i - lines / 2) * 4;

        let d = "";
        for (let x = 0; x <= 1200; x += 4) {
          const y =
            yCenter +
            Math.sin(x * freq1 + phase) * amp1 +
            Math.sin(x * freq2 + phase * 0.7) * amp2 +
            Math.sin(x * 0.003 + t * 0.5) * 3 * noiseModifier;
          d += (x === 0 ? "M" : "L") + ` ${x} ${y.toFixed(1)}`;
        }
        path.setAttribute("d", d);
      });

      frameRef.current = requestAnimationFrame(animate);
    }

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [lines, color, height, effectiveSpeed, amplitudeModifier, noiseModifier]);

  return (
    <svg
      ref={svgRef}
      className={`signal-waveform ${className}`}
      viewBox={`0 0 1200 ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: lines }, (_, i) => (
        <path
          key={i}
          className="waveform-path"
          d={`M 0 ${height / 2}`}
          fill="none"
          stroke={`rgba(${color}, ${0.06 + i * 0.04})`}
          strokeWidth={0.8 - i * 0.15}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}