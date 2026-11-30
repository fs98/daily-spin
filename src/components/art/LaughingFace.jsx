import { useEffect, useRef } from "react";
import "./LaughingFace.css";

/**
 * Icon for the "Memes" category chip in Daily Spin.
 * An original laughing face on a lilac tile: squeezed eyes and a wide open
 * mouth. On click it bounces with laughter while the mouth opens and closes
 * (0.8 s). On hover over the chip, the face tilts a little.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function LaughingFace({ isAnimating = false, onAnimationEnd }) {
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

  // The mouth has its own animation, and its animationend bubbles up to this
  // group too. Only the group's own animation counts as the end.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="laughing-face"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="laughing-face__tile" width="40" height="40" rx="10" fill="#F8E9FF" />

      <g
        className={`laughing-face__figure${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <g className="laughing-face__head">
          <circle cx="20" cy="20" r="11.5" fill="#C289DC" stroke="#131C32" strokeWidth="2" />
          <path
            d="M13.2 13.5c.9-1 2-1.8 3.2-2.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13.5 18l2.5-2.2 2.5 2.2M21.5 18l2.5-2.2 2.5 2.2"
            fill="none"
            stroke="#455172"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="laughing-face__mouth">
            <path
              d="M13.5 21.5h13c0 4-2.9 6.8-6.5 6.8s-6.5-2.8-6.5-6.8z"
              fill="#131C32"
              stroke="#131C32"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
