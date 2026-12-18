import { useState, useEffect, useRef, useCallback } from "react";
import { useSignalEnvironment } from "./SignalEnvironment";

/**
 * GlitchText — renders text with a procedural glitch/interference effect.
 * Periodically applies chromatic aberration, horizontal displacement, and
 * character scrambling to simulate degraded signal transmission.
 *
 * Audiovisual Memory Coherence:
 *   - Degraded recovery states increase glitch frequency
 *   - Lower signal strength increases glitch intensity
 *   - Quiet periods reduce glitch frequency
 */
export function GlitchText({
  children,
  as: Tag = "span",
  className = "",
  intensity = "medium", // "subtle" | "medium" | "heavy"
  interval = 4000,      // ms between glitch bursts
  duration = 200,       // ms per glitch burst
  ...props
}) {
  const [glitching, setGlitching] = useState(false);
  const [scrambled, setScrambled] = useState("");
  const textRef = useRef(children);
  textRef.current = children;

  // Environmental state drives glitch behavior
  const { telemetry, recoveryState, atmospheric } = useSignalEnvironment();

  // Derive glitch modifiers from environmental state
  const isDegraded = recoveryState === "DEGRADED" || recoveryState === "UNSTABLE";
  const isQuietPeriod = atmospheric?.isQuietPeriod || false;

  // Effective interval: shorter (more frequent) when degraded, longer at night
  const effectiveInterval = isDegraded
    ? Math.floor(interval * 0.6)
    : isQuietPeriod
      ? Math.floor(interval * 1.5)
      : interval;

  // Effective intensity: escalate when signal is weak
  const effectiveIntensity = telemetry.signalStrength < 0.7
    ? (intensity === "subtle" ? "medium" : "heavy")
    : intensity;

  const scrambleMap = "█▓▒░╔╗╚╝╠╣╦╩╬│─┌┐└┘├┤┬┴┼";

  const scramble = useCallback((text) => {
    const chars = String(text).split("");
    const glitchCount = Math.ceil(chars.length * (effectiveIntensity === "heavy" ? 0.4 : effectiveIntensity === "medium" ? 0.2 : 0.1));
    const indices = new Set(
      Array.from({ length: glitchCount }, () => Math.floor(Math.random() * chars.length))
    );
    return chars.map((ch, i) =>
      indices.has(i) && ch !== " " ? scrambleMap[Math.floor(Math.random() * scrambleMap.length)] : ch
    ).join("");
  }, [effectiveIntensity]);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;

    const id = setInterval(() => {
      setGlitching(true);
      setScrambled(scramble(text));

      // Brief second glitch
      setTimeout(() => {
        setScrambled(scramble(text));
      }, duration * 0.4);

      setTimeout(() => {
        setGlitching(false);
        setScrambled("");
      }, duration);
    }, effectiveInterval + Math.random() * 2000);

    return () => clearInterval(id);
  }, [effectiveInterval, duration, scramble]);

  const glitchClass = glitching ? "glitch-text--active" : "";

  return (
    <Tag
      className={`glitch-text ${glitchClass} ${className}`}
      data-text={String(children)}
      {...props}
    >
      {glitching ? scrambled : children}
    </Tag>
  );
}