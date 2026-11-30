import { useEffect, useRef } from "react";
import "./Star.css";

/**
 * Icon for the "Celebrities" category chip in Daily Spin.
 * A star with a small sparkle on a lilac tile. On click the star pops and
 * twists while the sparkle twinkles (0.8 s). On hover over the chip, the star
 * tilts a little.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function Star({ isAnimating = false, onAnimationEnd }) {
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

  // The sparkle has its own animation, and its animationend bubbles up to this
  // group too. Only the group's own animation counts as the end.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="star"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="star__tile" width="40" height="40" rx="10" fill="#F8E9FF" />

      <g
        className={`star__figure${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <g className="star__shape">
          <path
            d="M20 9.5L23.53 16.15L30.94 17.45L25.71 22.85L26.76 30.3L20 27L13.24 30.3L14.29 22.85L9.06 17.45L16.47 16.15Z"
            fill="#C289DC"
            stroke="#131C32"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M15.4 19.6l2.8-.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        <g
          className="star__sparkle"
          fill="none"
          stroke="#455172"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M30.5 7v5M28 9.5h5" />
        </g>
      </g>
    </svg>
  );
}
