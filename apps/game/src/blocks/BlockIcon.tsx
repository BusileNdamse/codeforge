import type { ActionName } from '@codeforge/blocks';
const paths = {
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
export function BlockIcon({
  name,
}: {
  name: ActionName | 'repeat' | 'handle' | 'executing';
}) {
  return (
    <svg
      aria-hidden="true"
      data-icon={name}
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill={name === 'executing' ? 'currentColor' : 'none'}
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
