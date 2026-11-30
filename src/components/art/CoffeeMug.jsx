import { useEffect, useRef } from "react";
import "./CoffeeMug.css";

/**
 * Icon for the "The Office" category chip in Daily Spin.
 * A coffee mug on a lilac tile. On click it squashes, hops and puffs its steam
 * away (0.8 s). On hover over the chip, the steam lifts a little.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function CoffeeMug({ isAnimating = false, onAnimationEnd }) {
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

  // The steam has its own animation, and its animationend bubbles up to this
  // group too. Only the group's own hop counts as the end of the animation.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="coffee-mug"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="coffee-mug__tile" width="40" height="40" rx="10" fill="#F2D7FF" />

      <g
        className={`coffee-mug__body${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <g
          className="coffee-mug__steam"
          fill="none"
          stroke="#455172"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M14.5 14.5c-1.6-1.4 1.6-2.6 0-4.5" />
          <path d="M20.5 14.5c-1.6-1.4 1.6-2.6 0-4.5" />
        </g>

        <path
          d="M25.5 20.5h1.5a3.5 3.5 0 0 1 0 7h-1.5"
          fill="none"
          stroke="#131C32"
          strokeWidth="2"
        />
        <rect
          x="9.5"
          y="17.5"
          width="16"
          height="13"
          rx="3"
          fill="#C289DC"
          stroke="#131C32"
          strokeWidth="2"
        />
        <path d="M13 21v5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
