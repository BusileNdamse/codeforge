import { useEffect, useRef } from 'react';
import type { Rewards } from '@codeforge/content';
export function RewardSummary({ paid }: { paid: Rewards }) {
  const total = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    const node = total.current;
    if (
      !node ||
      !paid.credits ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const start = performance.now();
    let frame = 0;
    function tick(now: number) {
      const fraction = Math.min(1, (now - start) / 450);
      node!.textContent =
        '+' + Math.round(paid.credits * fraction) + ' credits';
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paid]);
  if (!paid.credits && !paid.crystals)
    return <p>No new rewards. Can you beat your best?</p>;
  return (
    <section aria-label="Rewards" className="reward-summary">
      <output aria-hidden="true" ref={total}>
        +{paid.credits} credits
      </output>
      {paid.clearCredits > 0 && <p>+{paid.clearCredits} credits for solving</p>}
      {paid.starCredits > 0 && (
        <p>
          +{paid.starCredits} credits for{' '}
          {paid.starCredits === 5
            ? 'a new star'
            : paid.starCredits / 5 + ' new stars'}
        </p>
      )}
      {!!paid.predictionCrystal && (
        <p>+1 crystal for predicting the stopping tile</p>
      )}
      {paid.starCrystal > 0 && <p>+1 crystal for 3 stars</p>}
      {paid.bossCrystals > 0 && <p>+2 crystals for restoring power</p>}
    </section>
  );
}
