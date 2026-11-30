import { useEffect, useRef } from "react";
import "./Rocket.css";

/**
 * Icon for the "Motivation" category chip in Daily Spin.
 * A rocket on a lilac tile. On click it squats, blasts off a little with a
 * long exhaust and lands with a bounce (0.8 s). On hover over the chip, it
 * lifts a little.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function Rocket({ isAnimating = false, onAnimationEnd }) {
  const onEndRef = useRef(onAnimationEnd);

  useEffect(() => {
    onEndRef.current = onAnimationEnd;
  });

  // With "reduce motion" on, the CSS switches the animation off, so the browser
  // never fires animationend. Report the end right away so the parent can reset
  // isAnimating.
  useEffect(() => {
    if (!isAnimating || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onEndRef.current?.();
    }
  }, [isAnimating]);

  // The exhaust has its own animation, and its animationend bubbles up to this
  // group too. Only the group's own animation counts as the end.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="rocket"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="rocket__tile" width="40" height="40" rx="10" fill="#F8E9FF" />

      <g
        className={`rocket__figure${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <g className="rocket__ship">
          <g
            className="rocket__exhaust"
            fill="none"
            stroke="#455172"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M17.5 29.5v1.5M20 29.5v3M22.5 29.5v1.5" />
          </g>

          <path
            d="M15 20.5l-3.5 3.5v3L15 26zM25 20.5l3.5 3.5v3L25 26z"
            fill="#C289DC"
            stroke="#131C32"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20 8c3.5 2.5 5 6 5 10.5V26H15v-7.5C15 14 16.5 10.5 20 8z"
            fill="#C289DC"
            stroke="#131C32"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="17" r="2.5" fill="#F8E9FF" stroke="#131C32" strokeWidth="2" />
          <path d="M17.5 21.5v2.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
