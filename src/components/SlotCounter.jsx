import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';

const HUNDREDS_DIGITS = [0, 1];
const TENS_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * 3-digit vertical slot-machine counter (000% -> 100%) with DM Mono light numerals
 * and an accent "%" glyph. Strip positions are updated imperatively at 60fps via refs
 * using GPU-only translate3d transforms.
 */
const SlotCounter = forwardRef(function SlotCounter({ label = 'LOADING WORK' }, ref) {
  const hundredsRef = useRef(null);
  const tensRef = useRef(null);
  const onesRef = useRef(null);
  const srRef = useRef(null);
  const lastAnnounced = useRef(-1);

  const onesDigits = useMemo(
    () => Array.from({ length: 101 }, (_, i) => i % 10),
    []
  );

  useImperativeHandle(ref, () => ({
    setValue(rawProgress) {
      const value = Math.max(0, Math.min(100, rawProgress));

      // Ones strip advances continuously across 0..100 for authentic drum spin
      const onesPos = value;
      // Tens digit settles crisply on each integer and rolls smoothly between x8.8 -> (x+1)0.0
      const tensBase = Math.min(9, Math.floor(value / 10));
      const tensSub = Math.max(0, (value % 10) - 8.75) / 1.25;
      const tensPos = value >= 100 ? 10 : tensBase + smoothstep01(tensSub);
      // Hundreds digit rolls cleanly between 98.4 -> 100.0
      const hundredsPos = value >= 100 ? 1 : smoothstep01((value - 98.4) / 1.6);

      if (onesRef.current) {
        onesRef.current.style.transform = `translate3d(0, ${(-(onesPos / onesDigits.length) * 100).toFixed(4)}%, 0)`;
      }
      if (tensRef.current) {
        tensRef.current.style.transform = `translate3d(0, ${(-(tensPos / TENS_DIGITS.length) * 100).toFixed(4)}%, 0)`;
      }
      if (hundredsRef.current) {
        hundredsRef.current.style.transform = `translate3d(0, ${(-(hundredsPos / HUNDREDS_DIGITS.length) * 100).toFixed(4)}%, 0)`;
      }

      const rounded = Math.round(value);
      if (srRef.current && rounded !== lastAnnounced.current && (rounded % 25 === 0 || rounded === 100)) {
        lastAnnounced.current = rounded;
        srRef.current.textContent = `Loading portfolio work: ${rounded}%`;
      }
    },
  }), [onesDigits.length]);

  return (
    <div className="flex flex-col items-end select-none">
      <div
        aria-hidden="true"
        className="flex items-baseline font-sans tabular-nums text-5xl font-light tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl"
      >
        <div className="relative h-[1.06em] overflow-hidden">
          <div ref={hundredsRef} className="flex flex-col will-change-transform">
            {HUNDREDS_DIGITS.map((digit, idx) => (
              <span
                key={idx}
                className="flex h-[1.06em] w-[0.66em] items-center justify-center leading-[1.06em]"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>

        <div className="relative h-[1.06em] overflow-hidden">
          <div ref={tensRef} className="flex flex-col will-change-transform">
            {TENS_DIGITS.map((digit, idx) => (
              <span
                key={idx}
                className="flex h-[1.06em] w-[0.66em] items-center justify-center leading-[1.06em]"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>

        <div className="relative h-[1.06em] overflow-hidden">
          <div ref={onesRef} className="flex flex-col will-change-transform">
            {onesDigits.map((digit, idx) => (
              <span
                key={idx}
                className="flex h-[1.06em] w-[0.66em] items-center justify-center leading-[1.06em]"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>

        <span className="ml-0.5 text-3xl font-normal text-accent sm:text-4xl lg:text-5xl">
          %
        </span>
      </div>

      <span className="label-mono mt-1.5 text-[10px] text-muted sm:text-[11px]">
        {label}
      </span>

      <span ref={srRef} role="status" aria-live="polite" className="sr-only">
        Loading portfolio work: 0%
      </span>
    </div>
  );
});

export default SlotCounter;
