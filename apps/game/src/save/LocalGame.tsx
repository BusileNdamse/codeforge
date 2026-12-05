import { applyPresentation } from '../i18n/messages';
import { defaults, type Settings } from './settings';
import { configureAudio } from '../audio/audio';
import { stopReading } from '../audio/narration';
import { confirmAction } from '../lib/confirmAction';
import { actionError } from '../lib/actionError';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect, useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Region from '../region/Region';
import {
  openSaves,
  colours,
  validName,
  type Saves,
  type IndexedDbProgressStore,
} from './saves';
import type { Profile } from './database';
import './profiles.css';
const Workshop = import.meta.env.DEV
  ? lazy(() => import('../workshop/Workshop'))
  : null;
let connection: Promise<Saves> | undefined,
  updated = false;
const updates = new Set<() => void>();
const subscribe = (listener: () => void) => {
  updates.add(listener);
  return () => {
    updates.delete(listener);
  };
};
function connect() {
  return (connection ??= openSaves(() => {
    updated = true;
    updates.forEach((l) => l());
  }));
}
function DeletePlayer({
  profile,
  remove,
}: {
  profile: Profile;
  remove: () => Promise<void>;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    dialog = useRef<HTMLDialogElement>(null);
  const [holding, hold] = useState(false),
    [busy, setBusy] = useState(false);
  function release() {
    clearTimeout(timer.current);
    hold(false);
  }
  async function deleteConfirmed() {
    setBusy(true);
    try {
      await remove();
    } finally {
      setBusy(false);
      dialog.current?.close?.();
    }
  }
  function confirmDelete() {
    confirmAction(
      dialog.current,
      'Delete ' + profile.nickname + ' and their progress?',
      () => void deleteConfirmed(),
    );
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <button
        className={holding ? 'holding' : ''}
        aria-label={'Hold to delete ' + profile.nickname}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hold(true);
          timer.current = setTimeout(() => {
            release();
            confirmDelete();
          }, 2000);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={(e) => {
          if (e.detail === 0) confirmDelete();
        }}
      >
        Hold to delete
      </button>
      <dialog ref={dialog} aria-labelledby={'delete-' + profile.id}>
        <h2 id={'delete-' + profile.id}>Delete {profile.nickname}?</h2>
        <p>
          Their stars, coins and Bolt’s things will be removed from this device.
        </p>
        <button onClick={() => dialog.current?.close()}>Keep player</button>{' '}
        <button disabled={busy} onClick={() => void deleteConfirmed()}>
          Delete player
        </button>
      </dialog>
    </>
  );
}
function ProfileRegion(props: React.ComponentProps<typeof Region>) {
  const settings = useSyncExternalStore(props.store.subscribe, props.store.getSettings);
  const [applied, ready] = useState<Settings>();
  useLayoutEffect(() => {
    let active = true;
    configureAudio(settings);
    void applyPresentation(settings).then(() => { if (active) ready(settings); });
    return () => { active = false; stopReading(); };
  }, [settings]);
  useLayoutEffect(() => () => { configureAudio(defaults); void applyPresentation(defaults); }, []);
  return applied ? <Region {...props} /> : null;
}
export default function LocalGame({ onBack }: { onBack: () => void }) {
  const [saves, setSaves] = useState<Saves>(),
    [profiles, list] = useState<Profile[]>([]),
    [active, activate] = useState<IndexedDbProgressStore>();
  const [screen, show] = useState<
      'loading' | 'picker' | 'new' | 'region' | 'workshop'
    >('loading'),
    [nickname, name] = useState(''),
    [colour, paint] = useState<string>(colours[0]),
    [error, notify] = useState(''),
    [dismissed, dismiss] = useState(false),
    [busy, setBusy] = useState(false);
  const newer = useSyncExternalStore(subscribe, () => updated),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      const db = await connect(),
        all = await db.profiles(),
        single = all.length === 1 ? await db.select(all[0]!.id) : undefined;
      if (live) {
        setSaves(db);
        list(all);
        activate(single);
        show(single ? 'region' : 'picker');
      }
    })().catch((error: unknown) => {
      if (live) notify(actionError(error));
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    heading.current?.focus();
  }, [screen]);
  const choose = async (id: string) => {
    const store = await saves!.select(id);
    activate(store);
    show('region');
  };
  const guard = async (fn: () => Promise<void>) => {
    setBusy(true);
    notify('');
    try {
      await fn();
    } catch (e) {
      notify(actionError(e));
    } finally {
      setBusy(false);
    }
  };
  const switchPlayer = useCallback(() => {
    void guard(async () => {
      list(await saves!.profiles());
      activate(undefined);
      show('picker');
    });
  }, [saves]);
  let body;
  if (newer)
    return (
      <main className="region station-page">
        <div className="station-card" role="alert">
          <p>CodeForge was updated. Tap to reload.</p>
          <button onClick={() => location.reload()}>Reload</button>
        </div>
      </main>
    );
  if (screen === 'region' && active)
    body = (
      <ProfileRegion
        store={active}
        onSwitch={switchPlayer}
        onBack={onBack}
        {...(Workshop ? { onWorkshop: () => show('workshop') } : {})}
      />
    );
  else if (screen === 'workshop' && Workshop)
    body = (
      <Suspense fallback={<main>Opening Workshop…</main>}>
        <Workshop onBack={() => show('region')} />
      </Suspense>
    );
  else
    body = (
      <main className="region station-page">
        <section className="station-card">
          <h1 ref={heading} tabIndex={-1}>
            {screen === 'loading'
              ? 'Opening the lab…'
              : screen === 'new'
                ? 'New player'
                : "Who's playing?"}
          </h1>
          {screen === 'loading' && error && (
            <button onClick={onBack}>Back</button>
          )}
          {screen === 'picker' && (
            <>
              <div className="profile-list">
                {profiles.map((p) => (
                  <div className="profile-row" key={p.id}>
                    <button
                      className="profile-tile"
                      style={{ borderLeftColor: p.colour }}
                      disabled={busy}
                      onClick={() => void guard(() => choose(p.id))}
                    >
                      {p.nickname}
                    </button>
                    <DeletePlayer
                      profile={p}
                      remove={() =>
                        guard(async () => {
                          await saves!.delete(p.id);
                          list(await saves!.profiles());
                        })
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="region-actions">
                {profiles.length < 4 && (
                  <button
                    className="go"
                    onClick={() => {
                      name('');
                      paint(colours[0]);
                      show('new');
                    }}
                  >
                    New player
                  </button>
                )}
                <button onClick={onBack}>Back</button>
              </div>
            </>
          )}
          {screen === 'new' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (busy) return;
                void guard(async () => {
                  const p = await saves!.create(nickname, colour);
                  await choose(p.id);
                });
              }}
            >
              <label className="nickname">
                Nickname
                <input
                  value={nickname}
                  onChange={(e) => name(e.target.value)}
                  maxLength={12}
                  autoComplete="off"
                  aria-describedby="nickname-help"
                />
              </label>
              <p id="nickname-help">Use a nickname, not your real name.</p>
              <div className="region-actions">
                {['Bright Fox', 'Moon Otter', 'Swift Kiwi'].map((n) => (
                  <button type="button" key={n} onClick={() => name(n)}>
                    {n}
                  </button>
                ))}
              </div>
              <fieldset>
                <legend>Choose a colour</legend>
                {colours.map((c, i) => (
                  <label key={c} className="swatch">
                    <input
                      type="radio"
                      name="colour"
                      checked={c === colour}
                      onChange={() => paint(c)}
                    />
                    <i style={{ background: c }} />
                    {['Blue', 'Orange', 'Green', 'Purple'][i]}
                  </label>
                ))}
              </fieldset>
              <div className="region-actions">
                <button className="go" disabled={busy || !validName(nickname)}>
                  Create player
                </button>
                <button type="button" onClick={() => show('picker')}>
                  Back
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    );
  return (
    <div className="local-session">
      {saves && !saves.db && !dismissed && (
        <aside className="save-notice">
          <span role="status">Progress won't be saved on this device.</span>
          <button onClick={() => dismiss(true)}>Dismiss</button>
        </aside>
      )}
      {error && (
        <p className="save-notice" role="alert">
          {error}
        </p>
      )}
      {body}
    </div>
  );
}
