import { useEffect, useRef } from "react";
import "./Terminal.css";

/**
 * Icon for the "Tech" category chip in Daily Spin.
 * A terminal window with a prompt and a cursor on a lilac tile. On click the
 * window presses in and pops back while the cursor blinks three times (0.8 s).
 * On hover over the chip, the prompt nudges forward.
 *
 * Props
 * - isAnimating: true while the click animation should play
 * - onAnimationEnd: called once when the click animation has finished
 */
export default function Terminal({ isAnimating = false, onAnimationEnd }) {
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

  // The cursor has its own animation, and its animationend bubbles up to this
  // group too. Only the group's own animation counts as the end.
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    onEndRef.current?.(event);
  };

  return (
    <svg
      className="terminal"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="terminal__tile" width="40" height="40" rx="10" fill="#F8E9FF" />

      <g
        className={`terminal__figure${isAnimating ? " is-animating" : ""}`}
        onAnimationEnd={handleAnimationEnd}
      >
        <rect
          x="8.5"
          y="10.5"
          width="23"
          height="19"
          rx="3"
          fill="#C289DC"
          stroke="#131C32"
          strokeWidth="2"
        />
        <path d="M8.5 15h23" stroke="#131C32" strokeWidth="2" />
        <path d="M12 12.8h3" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

        <g className="terminal__prompt">
          <path
            d="M12.5 19l3 2.5-3 2.5"
            fill="none"
            stroke="#455172"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <rect
          className="terminal__cursor"
          x="18"
          y="22.5"
          width="5.5"
          height="2.5"
          rx="1"
          fill="#131C32"
        />
      </g>
    </svg>
  );
}
