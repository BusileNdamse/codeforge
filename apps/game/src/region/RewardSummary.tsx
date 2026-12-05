import englishCopy from '../i18n/english/RewardSummary.json';
import { message } from '../i18n/messages';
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
      node!.textContent = message(englishCopy.valueCredits, {
        value: Math.round(paid.credits * fraction),
      });
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paid]);
  if (!paid.credits && !paid.crystals)
    return <p>{message(englishCopy.noNewRewardsCanYouBeatYourBest)}</p>;
  return (
    <section
      aria-label={message(englishCopy.rewards)}
      className="reward-summary"
    >
      <output aria-hidden="true" ref={total}>
        {message(englishCopy.creditsCredits, { credits: paid.credits })}
      </output>
      {paid.clearCredits > 0 && (
        <p>
          {message(englishCopy.clearCreditsCreditsForSolving, {
            clearCredits: paid.clearCredits,
          })}
        </p>
      )}
      {paid.starCredits > 0 && (
        <p>
          {message(englishCopy.starCreditsCreditsFor, {
            starCredits: paid.starCredits,
          })}
          {paid.starCredits === 5
            ? message(englishCopy.aNewStar)
            : message(englishCopy.valueNewStars, {
                value: paid.starCredits / 5,
              })}
        </p>
      )}
      {!!paid.predictionCrystal && (
        <p>{message(englishCopy.label1CrystalForPredictingTheStoppingTile)}</p>
      )}
      {paid.starCrystal > 0 && (
        <p>{message(englishCopy.label1CrystalFor3Stars)}</p>
      )}
      {paid.bossCrystals > 0 && (
        <p>{message(englishCopy.label2CrystalsForRestoringPower)}</p>
      )}
    </section>
  );
}
