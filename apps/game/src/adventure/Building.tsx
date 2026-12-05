import englishCopy from '../i18n/english/Building.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { awakeningLab, lessons, type Look } from '@codeforge/content';
import { drawMachine, roomFloor } from '../world/rooms';
import { BoltPortrait } from '../world/BoltPortrait';
import './adventure.css';
import type { Progress } from '../region/progress';
export function Island({ canyon = false }: { canyon?: boolean }) {
  return (
    <svg
      className="island-sky"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dusk" x2=".25" y2="1">
          <stop stopColor="#293f60" />
          <stop offset=".55" stopColor="#589594" />
          <stop offset="1" stopColor="#f4b887" />
        </linearGradient>
        <linearGradient id="cliff" x2=".2" y2="1">
          <stop stopColor="#68555d" />
          <stop offset="1" stopColor="#203849" />
        </linearGradient>
      </defs>
      <rect width="1000" height="600" fill="url(#dusk)" />
      <circle cx="816" cy="102" r="68" fill="#ffe6a8" opacity=".82" />
      {[55, 240, 480, 700, 910].map((x, i) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + (90 + (i % 3) * 70) + ')'}
          fill="#f2ddbc"
          opacity=".49"
        >
          <path d="M-88 9 Q-65 0 -46 5 Q-20 -29 8 -9 Q43 -8 49 3 Q68 2 83 9Z" />
        </g>
      ))}
      <path
        d="M0 370L120 218 200 320 295 260 430 360 613 207 735 298 875 185 1000 310V600H0Z"
        fill="#517c86"
      />
      <path
        d="M0 420L160 300 264 377 471 325 702 428 859 326 1000 366V600H0Z"
        fill="#7ea4a0"
      />
      {canyon && (
        <g>
          <path
            d="M0 600V272L195 260 310 401 392 365 425 520 504 552 557 355 655 321 715 214 1000 193V600Z"
            fill="#894e50"
          />
          <path
            d="M372 398L420 475 448 466 485 539 531 501 563 373 602 351"
            fill="none"
            stroke="#ffd46e"
            strokeWidth="12"
          />
        </g>
      )}
      <path
        d="M91 454Q284 403 488 422T910 451L822 483 746 480 680 552 619 515 543 584 495 534 401 565 358 500 262 514 213 474Z"
        fill="url(#cliff)"
      />
      <path
        d="M91 454Q285 398 485 414T910 451Q489 490 91 454Z"
        fill="#86ad8e"
      />
      <path d="M362 476l35 61 25-52m230-8 25 42 38-58" fill="#94766b" />
    </svg>
  );
}
export function Building({
  progress,
  enter,
  returning,
  look,
  mini = false,
  openRooms = false,
}: {
  progress: Progress;
  enter?: (i: number) => void;
  returning?: number | null;
  look?: Look;
  mini?: boolean;
  openRooms?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [travelling, travel] = useState<number | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (returning == null) return;
    const handle = requestAnimationFrame(() =>
      root.current
        ?.querySelector('.just-lit')
        ?.scrollIntoView({ block: 'nearest' }),
    );
    return () => cancelAnimationFrame(handle);
  }, [returning]);
  useLayoutEffect(() => {
    const canvases = root.current!.querySelectorAll<HTMLCanvasElement>(
      'canvas.machine-window',
    );
    const windows = Array.from(canvases, (cv, i) => {
      const level = awakeningLab[i]!,
        room = level.room,
        lit = !!progress[level.id],
        ctx = cv.getContext('2d')!;
      const bg = document.createElement('canvas');
      bg.width = cv.width;
      bg.height = cv.height;
      const b = bg.getContext('2d')!,
        color = roomFloor(room);
      b.fillStyle = lit ? color : '#263b47';
      b.fillRect(0, 0, 160, 65);
      b.fillStyle = lit ? '#798b80' : '#43545c';
      b.fillRect(0, 50, 160, 15);
      b.fillStyle = lit ? '#77898a' : '#344d5b';
      for (let x = 6; x < 160; x += 30) {
        b.fillRect(x, 0, 3, 52);
        b.fillRect(x, 48, 30, 3);
      }
      b.strokeStyle = lit ? '#b18357' : '#627584';
      b.lineWidth = 3;
      b.beginPath();
      b.moveTo(0, 22);
      b.lineTo(33, 22);
      b.lineTo(41, 14);
      b.lineTo(59, 14);
      b.stroke();
      // The room's side walls hold props so the central mechanism stays legible.
      const metal = lit ? '#526c70' : '#617986';
      b.strokeStyle = metal;
      b.fillStyle = metal;
      b.lineWidth = 2;
      for (const [n, prop] of room.props.entries()) {
        const x = n ? 131 : 20;
        if (['windows', 'meter', 'tank'].includes(prop)) {
          b.fillStyle = '#152f40';
          b.fillRect(x - 11, 9, 23, 23);
          b.fillStyle = lit ? '#8bd0cd' : '#486879';
          b.fillRect(x - 8, 12, 17, 16);
          b.fillStyle = metal;
          b.fillRect(x, 10, 2, 22);
          b.fillRect(x - 10, 19, 22, 2);
        } else if (['rails', 'girders', 'hazards'].includes(prop)) {
          b.beginPath();
          b.moveTo(x - 9, 49);
          b.lineTo(x - 9, 3);
          b.lineTo(x + 11, 26);
          b.lineTo(x - 9, 46);
          b.stroke();
        } else if (['lamps', 'aerials'].includes(prop)) {
          b.fillRect(x, 0, 2, 13);
          b.fillStyle = lit ? '#ffce78' : '#7b8181';
          b.beginPath();
          b.arc(x + 1, 15, 5, 0, Math.PI * 2);
          b.fill();
          b.fillRect(x - 7, 12, 16, 4);
        } else if (['workbench', 'planters'].includes(prop)) {
          b.fillStyle = lit ? '#9d674a' : '#6f6860';
          b.fillRect(x - 14, 34, 28, 4);
          b.fillRect(x - 12, 38, 3, 13);
          b.fillRect(x + 8, 38, 3, 13);
          b.fillStyle = lit ? '#769a68' : '#687d75';
          b.fillRect(x - 5, 24, 9, 10);
        } else {
          b.fillStyle = metal;
          for (let j = 0; j < 4; j++) b.fillRect(x - 9, 27 + j * 4, 18, 2);
        }
      }
      return { ctx, room, lit, bg };
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function draw(all: boolean) {
      const start = performance.now();
      for (const { ctx, room, lit, bg } of windows) {
        if (!all && !lit) continue;
        ctx.drawImage(bg, 0, 0);
        ctx.save();
        ctx.translate(80, 30);
        ctx.scale(48, 48);
        ctx.translate(-room.mount[0] - 0.5, -room.mount[1] - 0.5);
        drawMachine(
          ctx,
          room,
          lit ? 1 : 0,
          reduced.matches ? 0 : start / 1000,
          reduced.matches,
        );
        ctx.restore();
      }
      if (import.meta.env.MODE === 'benchmark')
        performance.measure('building-draw', { start, end: performance.now() });
    }
    draw(true);
    const id = setInterval(() => {
      if (!reduced.matches && !document.hidden) draw(false);
    }, 180);
    return () => clearInterval(id);
  }, [progress]);
  function visit(i: number, target: HTMLButtonElement) {
    if (
      !enter ||
      travelling !== null ||
      (!openRooms && i > 0 && !progress[awakeningLab[i - 1]!.id])
    )
      return;
    const el = root.current!,
      rect = el.getBoundingClientRect(),
      dest = target.getBoundingClientRect();
    const doors = el.querySelectorAll('.room-door');
    const prev = doors[Math.max(0, i - 1)]?.getBoundingClientRect() ?? dest;
    for (const [name, n] of Object.entries({
      x: dest.left + dest.width / 2 - rect.left,
      y: dest.top + dest.height / 2 - rect.top,
      dx: prev.left - dest.left,
      dy: prev.top - dest.top,
    }))
      el.style.setProperty('--walk-' + name, n + 'px');
    const facade = el.querySelector<HTMLElement>('.cutaway')!;
    const house = facade.getBoundingClientRect();
    facade.style.transformOrigin =
      dest.left +
      dest.width / 2 -
      house.left +
      'px ' +
      (dest.top + dest.height / 2 - house.top) +
      'px';
    travel(i);
    timer.current = setTimeout(
      () => enter(i),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 620,
    );
  }
  return (
    <div
      ref={root}
      className={
        'forge-island' +
        (mini ? ' miniature' : '') +
        (travelling !== null ? ' entering' : '') +
        (returning != null ? ' returning' : '')
      }
      data-travel={travelling ?? undefined}
    >
      <Island />
      <div className="cutaway">
        <svg
          viewBox="0 0 800 58"
          className="roofline"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M30 49V27h28v22m56 0V8h16v41m5 0V18h12v31"
            fill="#5b5a55"
            stroke="#303e40"
            strokeWidth="3"
          />
          <path
            d="M348 48q4-33 45-33t47 33"
            fill="#87aa9c"
            stroke="#31484b"
            strokeWidth="4"
          />
          <path
            d="M393 15v32m-26-26 5 27m45-27-5 27"
            stroke="#496c6a"
            strokeWidth="3"
          />
          <path
            d="M680 48l10-32 13 32m-17-16h13m-23-21q1 25 26 10Z"
            fill="#a79c79"
            stroke="#33494c"
            strokeWidth="3"
          />
          <path d="M690 18l5-12" stroke="#33494c" strokeWidth="3" />
          <circle cx="695" cy="5" r="3" fill="#ffd277" />
          <path
            d="M0 56l28-13h743l29 13Z"
            fill="#ad7456"
            stroke="#514446"
            strokeWidth="3"
          />
        </svg>
        <ol
          className="floor-grid"
          aria-label={message(englishCopy.forgeLabRoomsFromRoofToBasement)}
        >
          {awakeningLab.map((l, i) => {
            const stars = progress[l.id] ?? 0,
              state = stars
                ? 'repaired'
                : openRooms || !i || progress[awakeningLab[i - 1]!.id]
                  ? 'next'
                  : 'locked',
              system = lessons[i]!.system;
            const inner = (
              <>
                <canvas
                  className="machine-window"
                  width="160"
                  height="65"
                  aria-hidden="true"
                />
                <strong>{display(system)}</strong>
                <span className="room-status">
                  {state === 'locked' ? (
                    <>
                      <svg
                        viewBox="0 0 18 18"
                        width="14"
                        height="14"
                        aria-hidden="true"
                      >
                        <path
                          d="M5 8V6a4 4 0 018 0v2m-9 0h10v8H4Z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>{' '}
                      {message(englishCopy.locked)}
                    </>
                  ) : stars ? (
                    <>
                      {message(englishCopy.repaired)}{' '}
                      <span
                        role="img"
                        aria-label={message(englishCopy.starsOf3Stars, {
                          stars: stars,
                        })}
                      >
                        {Array.from({ length: 3 }, (_, i) => (
                          <BlockIcon
                            key={i}
                            name={i < stars ? 'star' : 'outlineStar'}
                          />
                        ))}
                      </span>{' '}
                      {message(englishCopy.replay)}
                    </>
                  ) : (
                    message(englishCopy.next)
                  )}
                </span>
              </>
            );
            return (
              <li
                data-level={l.id}
                data-state={state}
                key={l.id}
                className={
                  (l.boss ? 'core-room ' : '') +
                  (returning === i ? 'just-lit' : '')
                }
                style={{ '--floor': Math.floor(i / 4) } as CSSProperties}
              >
                {mini ? (
                  <div className="room-door">{inner}</div>
                ) : (
                  <button
                    className="room-door"
                    aria-disabled={state === 'locked'}
                    onClick={(e) => visit(i, e.currentTarget)}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {travelling !== null && (
        <div className="walk-bolt">
          <BoltPortrait mood="happy" look={look} />
        </div>
      )}
    </div>
  );
}
export default Building;
