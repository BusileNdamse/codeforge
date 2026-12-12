import factory from '../i18n/english/Factory.json';
import { cards as conceptCards } from '../learning/conceptCards';
import labels from '../i18n/english/Screens.json';
import { GarageWall, Picture } from '../menu/Picture';
import { BlockIcon } from '../blocks/BlockIcon';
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
import play from '../i18n/english/Play.json';
import railway from '../i18n/english/Railway.json';
import orchard from '../i18n/english/Grove.json';
import { BoltHello } from '../world/BoltHello';
import { BoltPortrait } from '../world/BoltPortrait';
const Cards = lazy(() => import('../learning/Cards'));
const credits = (count: number) => message(englishCopy.costCredits, { count });
const crystals = (count: number) =>
  quantity(count, englishCopy.costCrystal, englishCopy.costCrystals);
const price = (item: Item) =>
  item.currency === 'crystals' ? crystals(item.price) : credits(item.price);
const tabs = ['paint', 'hats', 'gadgets', 'skills'] as const;
const tabIcons = ['paint', 'hat', 'wrench', 'bulb'] as const;
const skillIdeas = [
  'seq',
  'collect',
  'debug.fix',
  'loop.repeat',
  'condition.branch',
] as const;
const skillIcons = ['move', 'pick_up', 'wrench', 'repeat', 'eye'] as const;
function Money({
  count,
  currency,
}: {
  count: number;
  currency: Item['currency'];
}) {
  return (
    <span
      className="coin-chip"
      role="img"
      aria-label={currency === 'credits' ? credits(count) : crystals(count)}
    >
      <BlockIcon name={currency === 'credits' ? 'coin' : 'gem'} />
      <span aria-hidden="true">{count}</span>
    </span>
  );
}
export function Bay({
  store,
  onBack,
  destination,
  brain,
  gallery,
}: {
  store: IndexedDbProgressStore;
  onBack: () => void;
  destination?: string;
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
  const [tab, select] = useState<(typeof tabs)[number]>('paint'),
    [item, preview] = useState<Item>(shop[0]!),
    [error, notify] = useState(''),
    [busy, pending] = useState(false),
    [reacting, react] = useState(0),
    [skill, inspect] = useState('');
  const dialog = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  useEffect(() => {
    if (!reacting) return;
    const id = setTimeout(() => react(0), 1100);
    return () => clearTimeout(id);
  }, [reacting]);
  const look = appearance(
    companion,
    store.data.profile.colour,
    store.data.levels,
  );
  const dressed = (i: Item) =>
    appearance(
      { ...companion, equipped: { ...companion.equipped, [i.kind]: i.id } },
      store.data.profile.colour,
      store.data.levels,
    );
  async function change(i: Item, action: ShopAction) {
    pending(true);
    notify('');
    try {
      await store.shop(i.id, action);
      react((v) => v + 1);
    } catch (e) {
      notify(actionError(e));
    } finally {
      pending(false);
      dialog.current?.close?.();
    }
  }
  function choose(i: Item) {
    if (companion.owned.includes(i.id)) {
      void change(i, companion.equipped[i.kind] === i.id ? 'unequip' : 'equip');
      return;
    }
    preview(i);
    confirmAction(
      dialog.current,
      message(englishCopy.purchase, {
        item: message(i.name),
        price: price(i),
      }) +
        ' ' +
        message(labels.balance, { count: wallet[i.currency] - i.price }),
      () => void change(i, 'buy'),
    );
  }
  return (
    <main className="scene-page garage">
      <header className="garage-tools">
        <button onClick={onBack}>
          <Picture
            icon="back"
            label={destination ?? message(englishCopy.map)}
          />
        </button>
        <div
          className="wallet"
          role="group"
          aria-label={message(englishCopy.wallet, {
            credits: credits(wallet.credits),
            crystals: crystals(wallet.crystals),
          })}
        >
          <Money currency="credits" count={wallet.credits} />
          <Money currency="crystals" count={wallet.crystals} />
        </div>
        <button
          onClick={() => {
            setDraft(settings.robotName);
            rename(!renaming);
          }}
        >
          <Picture icon="text" label={message(englishCopy.rename)} />
        </button>
      </header>
      <h1
        ref={heading}
        tabIndex={-1}
        aria-label={message(englishCopy.robotSBay)}
      >
        {message(labels.bay)}
      </h1>
      {renaming && (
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
      )}
      <div className="turntable">
        <GarageWall />
        <BoltHello look={look} mood={reacting ? 'happy' : 'idle'} />
      </div>
      <div
        className="module-shelf"
        role="group"
        aria-label={message(englishCopy.installedModules)}
      >
        {(
          [
            [look.core, play.core, 'power'],
            [look.springs, railway.springs, 'repeat'],
            [look.toolArm, factory.arm, 'wrench'],
            [look.lens, orchard.lensGlow, 'eye'],
          ] as const
        )
          .filter(([earned]) => earned)
          .map(([, label, icon]) => (
            <span
              className="upgrade-badge"
              key={icon}
              role="img"
              aria-label={message(label)}
              title={message(label)}
            >
              <BlockIcon name={icon} />
            </span>
          ))}
        {companion.modules.map((id) => (
          <span
            key={id}
            role="img"
            title={display(modules[id].description)}
            aria-label={display(modules[id].name)}
          >
            <BlockIcon
              name={id === 'gyro' ? 'repeat' : id === 'eye' ? 'eye' : 'gear'}
            />
            <span>{display(modules[id].name)}</span>
          </span>
        ))}
      </div>
      <div className="shop-tabs">
        {tabs.map((t, i) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              select(t);
              notify('');
            }}
          >
            <BlockIcon name={tabIcons[i]!} />
            {message(labels[t])}
          </button>
        ))}
      </div>
      {tab === 'skills' ? (
        <>
          <div className="skill-meters">
            {skills(store.data.mastery.values).map(({ name, value }, i) => (
              <button
                key={name}
                aria-expanded={skill === name}
                onClick={() => inspect(skill === name ? '' : name)}
              >
                <BlockIcon name={value === null ? 'lock' : skillIcons[i]!} />
                <strong>{display(name)}</strong>
                <meter
                  aria-label={display(name)}
                  min={0}
                  max={1}
                  value={value ?? 0}
                />
                {value !== null && value >= 0.85 && <BlockIcon name="star" />}
                {skill === name && (
                  <small>
                    {display(conceptCards[skillIdeas[i]!][1])}{' '}
                    <span className="sr-only">
                      {message(labels.progress, {
                        skill: display(name),
                        value:
                          value === null
                            ? message(englishCopy.comingLater)
                            : Math.round(value * 100) + '%',
                      })}
                    </span>
                  </small>
                )}
              </button>
            ))}
          </div>
          {store.data.mastery.learned.length > 0 && (
            <details>
              <summary>
                <Picture icon="notes" label={message(labels.skillsLog)} />
              </summary>
              <Suspense fallback={null}>
                <Cards
                  tags={store.data.mastery.learned}
                  title={message(englishCopy.thingsRobotLearned)}
                />
              </Suspense>
            </details>
          )}
          <details>
            <summary>
              {message(englishCopy.bugsCaughtValue, {
                value: store.data.profile.skills?.bugs?.length ?? 0,
              })}
            </summary>
            {store.data.profile.skills?.bugs?.map((id) => (
              <span
                key={id}
                aria-label={message(englishCopy.caughtGlitchInId, { id })}
                role="img"
              >
                <Gremlin jar />
              </span>
            ))}
          </details>
        </>
      ) : (
        <div className="wares">
          {shop
            .filter((i) =>
              tab === 'paint'
                ? i.kind === 'body'
                : tab === 'hats'
                  ? i.kind === 'topper'
                  : ['eyes', 'trail'].includes(i.kind),
            )
            .map((i) => {
              const owned = companion.owned.includes(i.id),
                wearing = companion.equipped[i.kind] === i.id;
              return (
                <button
                  key={i.id}
                  disabled={busy || (!owned && wallet[i.currency] < i.price)}
                  onClick={() => choose(i)}
                >
                  <span className="sr-only">
                    {message(
                      owned
                        ? wearing
                          ? englishCopy.unequip
                          : englishCopy.equip
                        : labels.buy,
                    )}
                  </span>
                  <span aria-hidden="true">
                    <BoltPortrait still look={dressed(i)} />
                  </span>
                  <strong data-item-name>{display(i.name)}</strong>
                  {owned ? (
                    <small>
                      {message(wearing ? labels.wearing : labels.yours)}
                    </small>
                  ) : (
                    <Money currency={i.currency} count={i.price} />
                  )}
                </button>
              );
            })}
        </div>
      )}
      <footer className="picture-actions">
        {(
          [
            [brain, 'brain', englishCopy.robotSBrain],
            [gallery, 'notes', englishCopy.realRobots],
          ] as const
        ).map(([action, icon, label]) => (
          <button key={icon} onClick={action}>
            <Picture icon={icon} label={message(label)} />
          </button>
        ))}
      </footer>
      {error && <p role="alert">{display(error)}</p>}
      <dialog ref={dialog} aria-labelledby="buy-title">
        <h2 id="buy-title">
          {message(englishCopy.buyValue2, { value: display(item.name) })}
        </h2>
        <BoltPortrait still look={dressed(item)} />
        <Money currency={item.currency} count={item.price} />
        <p>
          {message(labels.balance, {
            count: wallet[item.currency] - item.price,
          })}
        </p>
        <button onClick={() => dialog.current?.close()}>
          {message(labels.later)}
        </button>
        <button disabled={busy} onClick={() => void change(item, 'buy')}>
          {message(labels.buy)}
        </button>
      </dialog>
    </main>
  );
}
