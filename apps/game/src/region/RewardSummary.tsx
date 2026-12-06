import englishCopy from '../i18n/english/RewardSummary.json';
import { message } from '../i18n/messages';
import type { Rewards } from '@codeforge/content';
export function RewardSummary({ paid }: { paid: Rewards }) {
  if (!paid.credits && !paid.crystals)
    return <p>{message(englishCopy.noNewRewardsCanYouBeatYourBest)}</p>;
  return (
    <section
      aria-label={message(englishCopy.rewards)}
      className="reward-summary"
    >
      <strong>
        {message(englishCopy.creditsCredits, { credits: paid.credits })}
      </strong>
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
