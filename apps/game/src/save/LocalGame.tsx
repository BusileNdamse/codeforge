import { BoltPortrait } from '../world/BoltPortrait';
import brand from '../i18n/english/App.json';
import { Picture } from '../menu/Picture';
import { Island } from '../menu/Island';
import { Avatar } from '../menu/MapKit';
import { BlockIcon } from '../blocks/BlockIcon';
import { appearance, newCompanion } from '@codeforge/content';
import { AdultGate } from '../playtest/AdultGate';
import menus from '../i18n/english/Menu.json';
import { PlayPreferences } from '../play/PlayHeader';
import { passedForAccess } from '../region/progress';
import englishCopy from '../i18n/english/LocalGame.json';
import {
  applyPresentation,
  presentation,
  display,
  message,
} from '../i18n/messages';
import { defaults, type Settings } from './settings';
import { configureAudio } from '../audio/audio';
import { stopReading } from '../audio/narration';
import { confirmAction } from '../lib/confirmAction';
import { actionError } from '../lib/actionError';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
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
import '../menu/profile-art.css';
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
      message(englishCopy.deleteNicknameAndTheirProgress, {
        nickname: profile.nickname,
      }),
      () => void deleteConfirmed(),
    );
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <button
        className={holding ? 'holding' : ''}
        aria-label={message(englishCopy.holdToDeleteNickname, {
          nickname: profile.nickname,
        })}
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
        {message(englishCopy.holdToDelete)}
      </button>
      <dialog ref={dialog} aria-labelledby={'delete-' + profile.id}>
        <h2 id={'delete-' + profile.id}>
          {message(englishCopy.deleteNickname, { nickname: profile.nickname })}
        </h2>
        <p>
          {message(
            englishCopy.theirStarsCoinsAndRobotSThingsWillBeRemovedFromThisDevic,
          )}
        </p>
        <button onClick={() => dialog.current?.close()}>
          {message(englishCopy.keepPlayer)}
        </button>{' '}
        <button disabled={busy} onClick={() => void deleteConfirmed()}>
          {message(englishCopy.deletePlayer)}
        </button>
      </dialog>
    </>
  );
}
function ManageRow({
  profile,
  busy,
  rename,
  remove,
}: {
  profile: Profile;
  busy: boolean;
  rename: (name: string) => Promise<void>;
  remove: () => Promise<void>;
}) {
  const [name, setName] = useState(profile.nickname);
  return (
    <section>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void rename(name);
        }}
      >
        <label>
          {message(menus.rename)}
          <input
            maxLength={12}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button
          disabled={
            busy || !validName(name) || name.trim() === profile.nickname
          }
        >
          {message(menus.saveName)}
        </button>
      </form>
      <DeletePlayer profile={profile} remove={remove} />
    </section>
  );
}
function ProfileRegion(props: React.ComponentProps<typeof Region>) {
  const settings = useSyncExternalStore(
    props.store.subscribe,
    props.store.getSettings,
  );
  const progress = useSyncExternalStore(props.store.subscribe, props.store.get);
  const grant = props.store.data.profile.playtestRegion;
  const canyonUnlocked = passedForAccess(progress, grant, 'lab-boss'),
    groveUnlocked =
      canyonUnlocked && passedForAccess(progress, grant, 'can-boss');
  const factoryUnlocked = passedForAccess(progress, grant, 'grove-boss');
  const [applied, ready] = useState<{
    settings: Settings;
    canyonUnlocked: boolean;
  }>();
  useLayoutEffect(() => {
    let active = true;
    void applyPresentation(
      settings,
      canyonUnlocked,
      groveUnlocked,
      factoryUnlocked,
    ).then(() => {
      if (active) {
        configureAudio({ ...settings, locale: presentation().locale });
        ready({ settings, canyonUnlocked });
      }
    });
    return () => {
      active = false;
    };
  }, [settings, canyonUnlocked, groveUnlocked, factoryUnlocked]);
  useEffect(
    () => () => {
      stopReading();
      configureAudio(defaults);
      void applyPresentation(defaults);
    },
    [],
  );
  const [error, setError] = useState('');
  return applied ? (
    <PlayPreferences.Provider
      value={{
        value: settings,
        change: (patch) =>
          props.store.configure(patch).catch((e) => setError(actionError(e))),
      }}
    >
      {error && <p role="alert">{display(error)}</p>}
      <Region {...props} />
    </PlayPreferences.Provider>
  ) : null;
}
export default function LocalGame({
  onBack,
  manage = false,
  initialLanguage = null,
  resumeMap = false,
}: {
  onBack: () => void;
  manage?: boolean;
  resumeMap?: boolean;
  initialLanguage?: Settings['locale'] | null;
}) {
  const [saves, setSaves] = useState<Saves>(),
    [profiles, list] = useState<Awaited<ReturnType<Saves['roster']>>>([]),
    [active, activate] = useState<IndexedDbProgressStore>();
  const [screen, show] = useState<
      'loading' | 'picker' | 'new' | 'region' | 'workshop' | 'gate' | 'manage'
    >('loading'),
    [nickname, name] = useState(''),
    [colour, paint] = useState<string>(colours[0]),
    [error, notify] = useState(''),
    [dismissed, dismiss] = useState(false),
    [busy, setBusy] = useState(false);
  const [grownEntry, startGrown] = useState(manage);
  const languageChoice = useRef(initialLanguage);
  const newer = useSyncExternalStore(subscribe, () => updated),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      const db = await connect(),
        all = await db.roster(),
        last = all.reduce<(typeof all)[number] | undefined>(
          (recent, item) =>
            !recent || item.lastPlayedAt > recent.lastPlayedAt ? item : recent,
          undefined,
        ),
        single =
          live && last && (!manage || all.length === 1)
            ? await db.select(last.id)
            : undefined;
      if (
        single &&
        !manage &&
        initialLanguage &&
        single.getSettings().locale !== initialLanguage
      )
        await single.configure({ locale: initialLanguage });
      if (live) {
        setSaves(db);
        list(all);
        activate(single);
        if (single) languageChoice.current = null;
        show(single ? 'region' : manage && !all.length ? 'gate' : 'picker');
      }
    })().catch((error: unknown) => {
      if (live) notify(actionError(error));
    });
    return () => {
      live = false;
    };
  }, [manage, initialLanguage]);
  useEffect(() => {
    heading.current?.focus();
  }, [screen]);
  const choose = async (id: string) => {
    const store = await saves!.select(id);
    if (
      languageChoice.current &&
      store.getSettings().locale !== languageChoice.current
    )
      await store.configure({ locale: languageChoice.current });
    languageChoice.current = null;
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
      list(await saves!.roster());
      activate(undefined);
      startGrown(false);
      show('picker');
    });
  }, [saves]);
  let body;
  if (newer)
    return (
      <main className="region station-page">
        <div className="station-card" role="alert">
          <p>{message(englishCopy.codeForgeWasUpdatedTapToReload)}</p>
          <button onClick={() => location.reload()}>
            {message(englishCopy.reload)}
          </button>
        </div>
      </main>
    );
  if (screen === 'region' && active)
    body = (
      <ProfileRegion
        store={active}
        resumeMap={resumeMap}
        grownEntry={grownEntry}
        onSwitch={switchPlayer}
        onBack={onBack}
        {...(Workshop ? { onWorkshop: () => show('workshop') } : {})}
      />
    );
  else if (screen === 'workshop' && Workshop)
    body = (
      <Suspense fallback={<main>{message(englishCopy.openingWorkshop)}</main>}>
        <Workshop onBack={() => show('region')} />
      </Suspense>
    );
  else if (screen === 'gate')
    body = (
      <AdultGate
        destination={message(menus.selectPlayer)}
        back={() => show('picker')}
        unlock={() => show('manage')}
      />
    );
  else if (screen === 'manage')
    body = (
      <main className="region station-page">
        <section className="station-card">
          <h1>{message(menus.manage)}</h1>
          {profiles.map((p) => (
            <ManageRow
              key={p.id}
              profile={p}
              busy={busy}
              rename={(n) =>
                guard(async () => {
                  await saves!.rename(p.id, n);
                  list(await saves!.roster());
                })
              }
              remove={() =>
                guard(async () => {
                  await saves!.delete(p.id);
                  list(await saves!.roster());
                })
              }
            />
          ))}
          <button onClick={() => show('picker')}>
            <Picture icon="back" label={message(menus.selectPlayer)} />
          </button>
        </section>
      </main>
    );
  else
    body = (
      <main className="region profile-place" data-crew={screen === 'picker'}>
        <Island />
        <section
          className={'profile-deck ' + (screen === 'picker' ? 'crew-deck' : '')}
        >
          {screen === 'picker' && (
            <header className="crew-brand">
              <strong className="forge-logo">{message(brand.codeForge)}</strong>
              <BoltPortrait waving mood="happy" />
            </header>
          )}
          <h1
            className={screen === 'picker' ? 'sr-only' : undefined}
            ref={heading}
            tabIndex={-1}
          >
            {screen === 'loading'
              ? message(englishCopy.openingTheLab)
              : screen === 'new'
                ? message(englishCopy.newPlayer)
                : message(englishCopy.whosPlaying)}
          </h1>
          {screen === 'loading' && error && (
            <button onClick={onBack}>
              <Picture icon="back" label={message(menus.homeCrumb)} />
            </button>
          )}
          {screen === 'picker' && (
            <>
              <div className="profile-list">
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    className="profile-tile"
                    disabled={busy}
                    onClick={() => void guard(() => choose(p.id))}
                  >
                    <Avatar look={p.look} />
                    <strong>{p.nickname}</strong>
                    <span className="profile-stars">
                      <BlockIcon name="star" />
                      <span aria-hidden="true">{p.stars}</span>
                      <span className="sr-only">
                        {message(menus.stars, { count: p.stars })}
                      </span>
                    </span>
                  </button>
                ))}
                {profiles.length < 4 && (
                  <button
                    className="new-tile"
                    onClick={() => {
                      name('');
                      paint(colours[0]);
                      show('new');
                    }}
                  >
                    <BlockIcon name="plus" />
                    {message(englishCopy.newPlayer)}
                  </button>
                )}
              </div>
              <button
                className="round profile-lock"
                aria-label={message(menus.manage)}
                onClick={() => show('gate')}
              >
                <BlockIcon name="lock" />
                {message(menus.manage)}
              </button>
              <button
                className="round profile-back"
                data-icon-action="back"
                aria-label={message(menus.homeCrumb)}
                onClick={onBack}
              >
                <BlockIcon name="back" />
                {message(menus.homeCrumb)}
              </button>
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
              <div className="paint-preview">
                <Avatar look={appearance(newCompanion(), colour)} />
              </div>
              <label className="nickname">
                {message(englishCopy.nickname)}
                <input
                  value={nickname}
                  onChange={(e) => name(e.target.value)}
                  maxLength={12}
                  autoComplete="off"
                  aria-describedby="nickname-help"
                />
              </label>
              <p id="nickname-help">
                {message(englishCopy.useANicknameNotYourRealName)}
              </p>
              <div className="region-actions">
                {[
                  englishCopy.brightFox,
                  englishCopy.moonOtter,
                  englishCopy.swiftKiwi,
                ].map((n) => (
                  <button type="button" key={n} onClick={() => name(n)}>
                    {display(n)}
                  </button>
                ))}
              </div>
              <fieldset>
                <legend>{message(englishCopy.chooseAColour)}</legend>
                {colours.map((c, i) => (
                  <label key={c} className="swatch">
                    <input
                      type="radio"
                      name="colour"
                      checked={c === colour}
                      onChange={() => paint(c)}
                    />
                    <i style={{ background: c }} />
                    <span>
                      {display(
                        [
                          englishCopy.blue,
                          englishCopy.orange,
                          englishCopy.green,
                          englishCopy.purple,
                        ][i],
                      )}
                    </span>
                  </label>
                ))}
              </fieldset>
              <div className="region-actions">
                <button className="go" disabled={busy || !validName(nickname)}>
                  {message(englishCopy.createPlayer)}
                </button>
                <button type="button" onClick={() => show('picker')}>
                  <Picture icon="back" label={message(menus.selectPlayer)} />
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
          <span role="status">
            {message(englishCopy.progressWontBeSavedOnThisDevice)}
          </span>
          <button onClick={() => dismiss(true)}>
            {message(englishCopy.dismiss)}
          </button>
        </aside>
      )}
      {error && (
        <p className="save-notice" role="alert">
          {display(error)}
        </p>
      )}
      {body}
    </div>
  );
}
