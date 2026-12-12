const paths = {
  aloud:
    'M2 4h19v12H10l-6 5v-5H2zM6 9h2l3-2v6l-3-2H6zm9-2q4 3 0 6m3-8q5 5 0 10',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-15-3 18',
  sizes: 'm1 18 2-6 2 6m-3-2h2m3 2 3-10 3 10m-5-3h4m3 3 4-15 4 15m-7-5h6',
  globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  hat: 'M3 16h18M6 16l2-10h8l2 10',
  paint: 'M4 14l9-9 6 6-8 9H4zM13 5l3-3 6 6-3 3',
  coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M14 8h-4v8h4',
  gem: 'M2 9l5-6h10l5 6-10 13zM2 9h20M9 9l3 13 3-13',
  sound: 'M3 9h4l6-5v16l-6-5H3zM16 8q6 4 0 8m3-11q8 7 0 14',
  text: 'M3 17l5-12 5 12M5 13h6m4 1q7-5 6 4h-6z',
  trophy:
    'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3q0 4 5 4m9-7h4v3q0 4-5 4m-4 3v4m-5 2h10',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  notebook:
    'M6 3h13q2 0 2 2v15q0 1-2 1H6zM9 3v18M3 6h4M3 11h4M3 16h4m9-10 1 2 2 .4-1.5 1.6.3 2.3-1.8-1-2 1 .4-2.3-1.6-1.6 2.2-.4z',
  pencil: 'm4 16 12-12 4 4L8 20l-5 1zM14 6l4 4',
  notes: 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 7v12',
  bolt: 'M4 7h16v12H4z M9 12h1m4 0h1M12 7V3m-2 0h4M1 11v4m22-4v4',
  brain:
    'M12 5c-3-5-7-1-6 2-4-1-6 6-2 8-1 5 5 8 8 4 4 4 10 1 8-4 4-3 2-9-2-8 1-4-3-7-6-2zM12 5v14M6 9l2 2m10 1-2 2',
  wrench: 'M20 3a6 6 0 0 1-7 9L5 21l-3-3 9-9a6 6 0 0 1 7-7l-4 4 3 2z',
  speed: 'M3 18a9 9 0 1 1 18 0H3zm9-4 5-5',
  bulb: 'M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7l-1 1H9z',
  gear: 'M9 3l1-2h4l1 2 3 2 2 1 2 4-2 2v2l2 2-2 4-3-1-2 2-1 2h-4l-1-2-3-2-2 1-2-4 2-2v-2L2 10l2-4 3 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  path: 'M3 21l4-7h10l4 7zM8 11l2-5h4l2 5z',
  carrying: 'M7 5l5-2 5 2v7l-5 2-5-2zM7 5l5 2 5-2m-5 2v7M2 12l3 5 7 3 7-3 3-5',
  battery: 'M8 5h8v16H8zM10 5V2h4v3m-1 3-3 5h4l-3 5',
  box: 'm3 7 9-4 9 4v12l-9 3-9-3z m0 0 9 4 9-4m-9 4v11',
  hole: 'M2 9l8-5 12 5-6 10-11-2z M5 10l7-3 6 3-5 5z',
  star: 'm12 2 3 6.4 7 .9-5.1 5 1.2 7-6.1-3.4-6.2 3.4 1.2-7-5-5 7-.9z',
  spark: 'm12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z',
  back: 'm13 5-7 7 7 7M6 12h15',
  forward: 'm11 5 7 7-7 7M3 12h15',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  power: 'm14 2-9 12h6l-1 8 9-13h-7z',
  grid: 'M3 3h18v18H3zM3 12h18M12 3v18',
  target: 'M12 2v5m0 10v5M2 12h5m10 0h5M7 7h10v10H7z',
  check: 'm3 12 6 6L21 5',
  pause: 'M8 4v16M16 4v16',
  trash: 'M4 6h16M8 6V3h8v3M6 6l1 15h10l1-15',
  more: 'M4 12h1m6 0h1m6 0h1',
  minus: 'M4 12h16',
  plus: 'M4 12h16M12 4v16',
  down: 'M12 3v17m-6-6 6 6 6-6',
  eye: 'M2 12q10-16 20 0-10 16-20 0zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  outlineStar: 'm12 2 3 6.4 7 .9-5.1 5 1.2 7-6.1-3.4-6.2 3.4 1.2-7-5-5 7-.9z',
  move: 'M12 20V4m-6 6 6-6 6 6',
  turn_left: 'M18 20v-8a4 4 0 0 0-4-4H4m5-5L4 8l5 5',
  turn_right: 'M6 20v-8a4 4 0 0 1 4-4h10m-5-5 5 5-5 5',
  pick_up: 'M5 17v3h14v-3M12 15V4m-4 4 4-4 4 4',
  drop: 'M5 17v3h14v-3M12 4v11m-4-4 4 4 4-4',
  wave: 'M6 13V8a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9c0 6-7 8-11 4l-4-5c-1-2 1-3 3-1l2 2',
  repeat:
    'M4 10a8 8 0 0 1 14-4l2 2m0-5v5h-5M20 14a8 8 0 0 1-14 4l-2-2m0 5v-5h5',
  executing: 'M6 4l13 8-13 8z',
  handle: 'M8 6h.1M16 6h.1M8 12h.1M16 12h.1M8 18h.1M16 18h.1',
};
export function BlockIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      data-icon={name}
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill={name === 'executing' || name === 'star' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={name === 'handle' ? 4 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name.startsWith('turn_') ? (
        <g
          transform={
            name === 'turn_left' ? 'translate(24,0) scale(-1,1)' : undefined
          }
        >
          <rect x="4" y="10" width="11" height="10" rx="3" />
          <path d="M6 13h7m-5 2h.1M4 4c7-3 15 0 15 9m-3-3 3 4 3-4" />
        </g>
      ) : (
        <path d={paths[name]} />
      )}
    </svg>
  );
}
