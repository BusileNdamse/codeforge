import {validRobotName} from '../save/settings';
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
const price = (item: Item) =>
  item.price + ' ' + (item.price === 1 ? 'crystal' : item.currency);
function Skills({ values }: { values: ReturnType<typeof skills> }) {
  const point = (i: number, v: number) => {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return [120 + Math.cos(angle) * 72 * v, 92 + Math.sin(angle) * 72 * v];
  };
  const polygon = (r: number) =>
    values.map((_, i) => point(i, r).join(',')).join(' ');
  return (
    <section>
      <h2>Bolt’s skills</h2>
      <svg
        viewBox="0 0 240 185"
        role="img"
        aria-label="Skill chart. Exact values are in the table below."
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
              {s.name}
            </text>
          );
        })}
      </svg>
      <table>
        <caption className="sr-only">Bolt’s skills</caption>
        <thead>
          <tr>
            <th>Skill</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {values.map((v) => (
            <tr
              key={v.name}
              className={v.value === null ? 'unavailable-skill' : undefined}
            >
              <th scope="row">{v.name}</th>
              <td>
                {v.value === null
                  ? 'Coming later'
                  : Math.round(v.value * 100) + '%'}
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
    if (!validRobotName(cleaned)) { notify('Use 1 to 12 letters, spaces or hyphens.'); return; }
    pending(true);
    try { await store.configure({ robotName: cleaned }); rename(false); notify(''); }
    catch (e) { notify(actionError(e)); }
    finally { pending(false); }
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
      ),
    [companion, shopping, item],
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
            {shopping ? 'Bolt’s shop' : 'Bolt’s bay'}
          </h1>
        </div>
        <button onClick={() => (shopping ? shopOpen(false) : onBack())}>
          {shopping ? 'Back to bay' : 'Map'}
        </button>
        {!shopping && (
          <>
            <button onClick={brain}>Bolt’s brain</button>
            <button onClick={gallery}>Real robots</button>
          </>
        )}
      </header>
      <div className={shopping ? 'bay-grid' : 'bay-grid with-skills'}>
        <section
          className="bay-card bolt-dock"
          aria-label={shopping ? 'Item preview' : 'Companion'}
        >
          <BoltPortrait look={look} />
          {!shopping && (renaming ? <form onSubmit={e => { e.preventDefault(); void saveName(draft); }}>
            <label>Robot name<input autoComplete="off" value={draft} onChange={e => setDraft(e.target.value)} /></label>
            <button disabled={busy}>Save name</button>
            <button disabled={busy} type="button" onClick={() => void saveName('Bolt')}>Restore default name</button>
            <button type="button" onClick={() => {rename(false);notify('');}}>Cancel</button>
          </form> : <button onClick={() => {setDraft(settings.robotName);rename(true);}}>Rename</button>)}
          <p className="wallet">
            {wallet.credits} credits · {wallet.crystals}{' '}
            {wallet.crystals === 1 ? 'crystal' : 'crystals'}
          </p>
          {shopping ? (
            <>
              <h2>{item.name}</h2>
              <p>{equipped ? 'Equipped' : owned ? 'Owned' : price(item)}</p>
              {owned ? (
                <button
                  disabled={busy}
                  onClick={() => void change(equipped ? 'unequip' : 'equip')}
                >
                  {equipped ? 'Unequip' : 'Equip'}
                </button>
              ) : (
                <button
                  className="go"
                  disabled={busy || wallet[item.currency] < item.price}
                  onClick={() =>
                    confirmAction(
                      dialog.current,
                      'Buy ' + item.name + ' for ' + price(item) + '?',
                      () => void change('buy'),
                    )
                  }
                >
                  Buy {item.name}
                </button>
              )}
            </>
          ) : (
            <button className="go" onClick={() => shopOpen(true)}>
              Shop
            </button>
          )}
        </section>
        {shopping ? (
          <section className="bay-card">
            <h2>Choose a look</h2>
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
                  <strong>{i.name}</strong>
                  <small>
                    {companion.equipped[i.kind] === i.id
                      ? 'Equipped'
                      : companion.owned.includes(i.id)
                        ? 'Owned'
                        : price(i)}
                  </small>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="bay-card">
              <h2>Installed modules</h2>
              {companion.modules.map((id) => (
                <div key={id}>
                  <h3>{modules[id].name}</h3>
                  <p>{modules[id].description}</p>
                </div>
              ))}
            </section>
            {store.data.mastery.learned.length > 0 && (
              <Suspense fallback={null}>
                <Cards
                  tags={store.data.mastery.learned}
                  title="Things Bolt learned"
                />
              </Suspense>
            )}
            <div className="bay-card skills-card">
              <section>
                <h2>
                  Bugs caught · {store.data.profile.skills?.bugs?.length ?? 0}
                </h2>
                {store.data.profile.skills?.bugs?.map((id) => (
                  <span
                    key={id}
                    aria-label={'Caught Glitch in ' + id}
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
      {error && <p role="alert">{error}</p>}
      <dialog ref={dialog} aria-labelledby="buy-title">
        <h2 id="buy-title">Buy {item.name}?</h2>
        <p>Spend {price(item)}?</p>
        <button onClick={() => dialog.current?.close()}>
          Keep browsing
        </button>{' '}
        <button disabled={busy} onClick={() => void change('buy')}>
          Confirm purchase
        </button>
      </dialog>
    </main>
  );
}
