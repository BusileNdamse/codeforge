import englishCopy from '../i18n/english/PythonPlan.json';
import { message } from '../i18n/messages';
import { useState } from 'react';
import { PlanLines } from './PlanLines';
export default function Reveal({
  canyon = false,
  source,
  done,
  show,
  onShow,
}: {
  canyon?: boolean;
  source: string;
  done: () => void;
  show: boolean;
  onShow: () => void;
}) {
  const [line, select] = useState(0);
  return (
    <main className="adventure-page" data-reveal={show ? 'python' : 'offer'}>
      <article>
        <h1>
          {show
            ? message(englishCopy.yourPlanInPython)
            : message(englishCopy.wantToSeeHowRealProgrammersWriteYourPlan)}
        </h1>
        {show ? (
          <>
            <p>
              {canyon
                ? message(englishCopy.rangeValueMeansDoItValue2Times, {
                    value: source.match(/range\((\d+)\)/)?.[1] ?? '6',
                    value2: source.match(/range\((\d+)\)/)?.[1] ?? '6',
                  })
                : message(
                    englishCopy.thisIsPythonARealLanguageForGamesWebsitesAndAI,
                  )}
            </p>
            {canyon && (
              <aside>
                <h2>{message(englishCopy.loops)}</h2>
                <p>
                  {message(
                    englishCopy.doingSomethingAgainWithoutWritingItAgain,
                  )}
                </p>
                <p>{message(englishCopy.programmersCallThisALoop)}</p>
              </aside>
            )}
            <PlanLines source={source} selected={line} select={select} paired />
            <button onClick={done}>{message(englishCopy.continue)}</button>
          </>
        ) : (
          <>
            <button onClick={onShow}>{message(englishCopy.showMe)}</button>
            <button onClick={done}>{message(englishCopy.later)}</button>
          </>
        )}
      </article>
    </main>
  );
}
