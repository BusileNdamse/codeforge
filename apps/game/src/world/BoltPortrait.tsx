import { useLayoutEffect, useRef } from 'react';
import { drawPortrait } from './bolt';
export function BoltPortrait({ celebrate = false }: { celebrate?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    drawPortrait(ref.current!, celebrate);
  }, [celebrate]);
  return (
    <canvas
      style={{ display: 'block', width: 144, height: 144, margin: '8px auto' }}
      width={288}
      height={288}
      ref={ref}
      role="img"
      aria-label={celebrate ? 'Bolt waves hello' : 'Bolt'}
    />
  );
}
