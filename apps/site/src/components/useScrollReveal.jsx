import { useEffect, useRef, useState } from "react";

/**
 * useScrollReveal — IntersectionObserver-based reveal hook.
 * Returns a ref to attach to the target element and a boolean `visible` state.
 * Elements fade + slide in when they enter the viewport.
 */
export function useScrollReveal(options = {}) {
  const {
    threshold = 0.12,
    rootMargin = "0px 0px -40px 0px",
    once = true,
  } = options;

  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, visible];
}

/**
 * ScrollReveal — wrapper component that applies a reveal animation class
 * when the element scrolls into view.
 */
export function ScrollReveal({ children, className = "", delay = 0, once = true }) {
  const [ref, visible] = useScrollReveal({ once });

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? "scroll-reveal--visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}