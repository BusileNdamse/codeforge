import englishCopy from '../i18n/english/Bay.json';
import { display, message, quantity } from '../i18n/messages';
import { validRobotName } from '../save/settings';
import { Gremlin } from '../adventure/Glitch';
import { confirmAction } from '../lib/confirmAction';
import { actionError } from '../lib/actionError';
import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  appearance,
  modules,
  shop,
  skills,
  type Item,
} from '@codeforge/content';
import type { IndexedDbProgressStore, ShopAction } from '../save/saves';
import { BoltPortrait } from '../world/BoltPortrait';
const Cards = lazy(() => import('../learning/Cards'));
const credits = (count: number) => message(englishCopy.costCredits, { count });
const crystals = (count: number) =>
  quantity(count, englishCopy.costCrystal, englishCopy.costCrystals);
const price = (item: Item) =>
  item.currency === 'crystals' ? crystals(item.price) : credits(item.price);
function Skills({ values }: { values: ReturnType<typeof skills> }) {
  const point = (i: number, v: number) => {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return [120 + Math.cos(angle) * 72 * v, 92 + Math.sin(angle) * 72 * v];
  };
  const polygon = (r: number) =>
    values.map((_, i) => point(i, r).join(',')).join(' ');
  return (
    <section>
      <h2>{message(englishCopy.robotSSkills)}</h2>
      <svg
        viewBox="0 0 240 185"
        role="img"
        aria-label={message(
          englishCopy.skillChartExactValuesAreInTheTableBelow,
        )}
      >
        {[0.33, 0.66, 1].map((r) => (
          <polygon
            key={r}
            points={polygon(r)}
            fill="none"
            stroke="var(--muted)"
          />
        ))}
        {values.map((s, i) => {
          const [x, y] = point(i, 1);
          return (
            <line
              key={s.name}
              x1="120"
              y1="92"
              x2={x}
              y2={y}
              stroke="var(--muted)"
            />
          );
        })}
        <polygon
          points={values
            .map((s, i) => point(i, s.value ?? 0).join(','))
            .join(' ')}
          fill="var(--accent)"
          fillOpacity=".6"
          stroke="var(--teal)"
          strokeWidth="3"
        />
        {values.map((s, i) => {
          const [x, y] = point(i, 1.16);
          return (
            <text
              key={s.name}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize="11"
              fill={s.value === null ? 'var(--muted)' : 'var(--ink)'}
            >
              {display(s.name)}
            </text>
          );
        })}
      </svg>
      <table>
        <caption className="sr-only">
          {message(englishCopy.robotSSkills)}
        </caption>
        <thead>
          <tr>
            <th>{message(englishCopy.skill)}</th>
            <th>{message(englishCopy.progress)}</th>
          </tr>
        </thead>
        <tbody>
          {values.map((v) => (
            <tr
              key={v.name}
              className={v.value === null ? 'unavailable-skill' : undefined}
            >
              <th scope="row">{display(v.name)}</th>
              <td>
                {v.value === null
                  ? message(englishCopy.comingLater)
                  : display(Math.round(v.value * 100) + '%')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
export function Bay({
  store,
  onBack,
  brain,
  gallery,
}: {
  store: IndexedDbProgressStore;
  onBack: () => void;
  brain: () => void;
  gallery: () => void;
}) {
  useSyncExternalStore(store.subscribe, store.get);
  const settings = useSyncExternalStore(store.subscribe, store.getSettings);
  const [renaming, rename] = useState(false);
  const [draft, setDraft] = useState(settings.robotName);
  async function saveName(name: string) {
    const cleaned = name.normalize('NFC').trim();
    if (!validRobotName(cleaned)) {
      notify(englishCopy.use1To12LettersSpacesOrHyphens);
      return;
    }
    pending(true);
    try {
      await store.configure({ robotName: cleaned });
      rename(false);
      notify('');
    } catch (e) {
      notify(actionError(e));
    } finally {
      pending(false);
    }
  }
  const { wallet, companion } = store.data;
  const [shopping, shopOpen] = useState(false),
    [item, preview] = useState<Item>(shop[0]!),
    [error, notify] = useState(''),
    [busy, pending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [shopping]);
  const look = useMemo(
    () =>
      appearance(
        shopping
          ? {
              ...companion,
              equipped: { ...companion.equipped, [item.kind]: item.id },
            }
          : companion,
        store.data.profile.colour,
      ),
    [companion, shopping, item, store.data.profile.colour],
  );
  async function change(action: ShopAction) {
    pending(true);
    notify('');
    try {
      await store.shop(item.id, action);
    } catch (e) {
      notify(actionError(e));
    } finally {
      pending(false);
      dialog.current?.close?.();
    }
  }
  const owned = companion.owned.includes(item.id),
    equipped = companion.equipped[item.kind] === item.id;
  return (
    <main className="region bay">
      <header className="map-head">
        <div>
          <p className="station">{store.data.profile.nickname}</p>
          <h1 ref={heading} tabIndex={-1}>
            {shopping
              ? message(englishCopy.robotSShop)
              : message(englishCopy.robotSBay)}
          </h1>
        </div>
        <button onClick={() => (shopping ? shopOpen(false) : onBack())}>
          {shopping ? message(englishCopy.backToBay) : message(englishCopy.map)}
        </button>
        {!shopping && (
          <>
            <button onClick={brain}>{message(englishCopy.robotSBrain)}</button>
            <button onClick={gallery}>{message(englishCopy.realRobots)}</button>
          </>
        )}
      </header>
      <div className={shopping ? 'bay-grid' : 'bay-grid with-skills'}>
        <section
          className="bay-card bolt-dock"
          aria-label={
            shopping
              ? message(englishCopy.itemPreview)
              : message(englishCopy.companion)
          }
        >
          <BoltPortrait look={look} />
          {!shopping &&
            (renaming ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveName(draft);
                }}
              >
                <label>
                  {message(englishCopy.robotName)}
                  <input
                    autoComplete="off"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                </label>
                <button disabled={busy}>{message(englishCopy.saveName)}</button>
                <button
                  disabled={busy}
                  type="button"
                  onClick={() => void saveName('Bolt')}
                >
                  {message(englishCopy.restoreDefaultName)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    rename(false);
                    notify('');
                  }}
                >
                  {message(englishCopy.cancel)}
                </button>
              </form>
            ) : (
              <button
                onClick={() => {
                  setDraft(settings.robotName);
                  rename(true);
                }}
              >
                {message(englishCopy.rename)}
              </button>
            ))}
          <p className="wallet">
            {message(englishCopy.wallet, {
              credits: credits(wallet.credits),
              crystals: crystals(wallet.crystals),
            })}
          </p>
          {shopping ? (
            <>
              <h2>{display(item.name)}</h2>
              <p>
                {equipped
                  ? message(englishCopy.equipped)
                  : owned
                    ? message(englishCopy.owned)
                    : display(price(item))}
              </p>
              {owned ? (
                <button
                  disabled={busy}
                  onClick={() => void change(equipped ? 'unequip' : 'equip')}
                >
                  {equipped
                    ? message(englishCopy.unequip)
                    : message(englishCopy.equip)}
                </button>
              ) : (
                <button
                  className="go"
                  disabled={busy || wallet[item.currency] < item.price}
                  onClick={() =>
                    confirmAction(
                      dialog.current,
                      message(englishCopy.purchase, {
                        item: message(item.name),
                        price: price(item),
                      }),
                      () => void change('buy'),
                    )
                  }
                >
                  {message(englishCopy.buyValue, { value: display(item.name) })}
                </button>
              )}
            </>
          ) : (
            <button className="go" onClick={() => shopOpen(true)}>
              {message(englishCopy.shop)}
            </button>
          )}
        </section>
        {shopping ? (
          <section className="bay-card">
            <h2>{message(englishCopy.chooseALook)}</h2>
            <div className="wares">
              {shop.map((i) => (
                <button
                  key={i.id}
                  aria-pressed={i.id === item.id}
                  onClick={() => {
                    preview(i);
                    notify('');
                  }}
                >
                  <strong>{display(i.name)}</strong>
                  <small>
                    {companion.equipped[i.kind] === i.id
                      ? message(englishCopy.equipped)
                      : companion.owned.includes(i.id)
                        ? message(englishCopy.owned)
                        : display(price(i))}
                  </small>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="bay-card">
              <h2>{message(englishCopy.installedModules)}</h2>
              {companion.modules.map((id) => (
                <div key={id}>
                  <h3>{display(modules[id].name)}</h3>
                  <p>{display(modules[id].description)}</p>
                </div>
              ))}
            </section>
            {store.data.mastery.learned.length > 0 && (
              <Suspense fallback={null}>
                <Cards
                  tags={store.data.mastery.learned}
                  title={message(englishCopy.thingsRobotLearned)}
                />
              </Suspense>
            )}
            <div className="bay-card skills-card">
              <section>
                <h2>
                  {message(englishCopy.bugsCaughtValue, {
                    value: store.data.profile.skills?.bugs?.length ?? 0,
                  })}
                </h2>
                {store.data.profile.skills?.bugs?.map((id) => (
                  <span
                    key={id}
                    aria-label={message(englishCopy.caughtGlitchInId, {
                      id: id,
                    })}
                    role="img"
                  >
                    <Gremlin jar />
                  </span>
                ))}
              </section>
              <Skills values={skills(store.data.mastery.values)} />
            </div>
          </>
        )}
      </div>
      {error && <p role="alert">{display(error)}</p>}
      <dialog ref={dialog} aria-labelledby="buy-title">
        <h2 id="buy-title">
          {message(englishCopy.buyValue2, { value: display(item.name) })}
        </h2>
        <p>
          {message(englishCopy.spendValue, { value: display(price(item)) })}
        </p>
        <button onClick={() => dialog.current?.close()}>
          {message(englishCopy.keepBrowsing)}
        </button>{' '}
        <button disabled={busy} onClick={() => void change('buy')}>
          {message(englishCopy.confirmPurchase)}
        </button>
      </dialog>
    </main>
  );
}
