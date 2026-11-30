import { useEffect, useRef } from "react";
import "./Mustache.css";

/**
 * Icon for the "Steve Harvey" category chip in Daily Spin.
 * A bold, thick mustache on a lilac tile (the mustache only, no face).
 * On click it stretches, then wiggles side to side and settles (0.8 s).
 * On hover over the chip, it tilts a little.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function Mustache({ isAnimating = false, onAnimationEnd }) {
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

  // Ignore animationend events that bubble up from child elements. Only the
  // group's own animation counts as the end.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="mustache"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="mustache__tile" width="40" height="40" rx="10" fill="#F8E9FF" />

      <g
        className={`mustache__figure${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <g className="mustache__shape">
          <path
            d="M20 17.5C22 14.8 26 13.8 29 15.3C31.8 16.8 33.5 20.5 34 25C31 25.3 27.5 24.8 24.8 24C22.8 23.4 21.2 22.6 20 21.5C18.8 22.6 17.2 23.4 15.2 24C12.5 24.8 9 25.3 6 25C6.5 20.5 8.2 16.8 11 15.3C14 13.8 18 14.8 20 17.5Z"
            fill="#C289DC"
            stroke="#131C32"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24.2 17.4c1.5-.6 3-.5 4.2.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
