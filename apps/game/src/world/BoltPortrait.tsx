import { useLayoutEffect, useRef } from 'react';
import { drawPortrait } from './bolt';
export function BoltPortrait({
  celebrate = false,
  look,
}: {
  celebrate?: boolean;
  look?: import('@codeforge/content').Look;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    drawPortrait(ref.current!, celebrate, look);
  }, [celebrate, look]);
  return (
    <canvas
      className="bolt-portrait"
      style={{ display: 'block', width: 144, height: 144, margin: '8px auto' }}
      width={288}
      height={288}
      ref={ref}
      role="img"
      aria-label={
        (celebrate ? 'Bolt waves hello' : 'Bolt') +
        (look?.gyro ? ' with the Gyro Spinner' : '')
      }
    />
  );
}
