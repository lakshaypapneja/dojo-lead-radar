import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  format?: 'number' | 'currency' | 'compact';
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 700,
  prefix = '',
  suffix = '',
  format = 'number',
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0);
  const startVal = useRef(0);

  useEffect(() => {
    const from = startVal.current;
    const to = value;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        startVal.current = to;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  let formatted = '';
  if (format === 'currency') {
    if (display >= 1_000_000) {
      formatted = `$${(display / 1_000_000).toFixed(2)}M`;
    } else if (display >= 1_000) {
      formatted = `$${Math.round(display / 1_000)}k`;
    } else {
      formatted = `$${Math.round(display).toLocaleString()}`;
    }
  } else if (format === 'compact') {
    formatted = Intl.NumberFormat('en-US', { notation: 'compact' }).format(Math.round(display));
  } else {
    formatted = Math.round(display).toLocaleString();
  }

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
