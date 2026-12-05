// Original small vector models. The card and the Canvas atlas use the same paths.
type Face = readonly [
  fill: string,
  path: string,
  stroke?: string,
  width?: number,
];
const ink = '#193c40',
  gold = '#ffc15c',
  mint = '#86e6d2';
export const models = {
  battery: [
    ['#ffd16833', 'M50 8a42 42 0 1 0 .1 0'],
    ['#ffdf7e66', 'M50 18a32 32 0 1 0 .1 0'],
    [ink, 'M31 30l10-6v-7l14-3 9 5v7l7 4v44l-11 9-29-6z'],
    ['#ca7635', 'M56 35l11-5v42l-11 7z'],
    [gold, 'M35 32l22 4v42l-22-5z'],
    ['#fff1ab', 'M35 31l10-6 21 5-10 5zM45 17l10 1v8l-10-2z'],
    [ink, 'M48 39l-9 17 8 1-4 12 13-19-9-1z'],
  ],
  box: [
    [ink, 'M11 32l37-20 40 18v43L51 92 11 73z'],
    ['#ffc46d', 'M15 32l33-16 35 15-33 17z'],
    ['#de944b', 'M15 37l33 16v32L15 70z'],
    ['#a95e37', 'M53 53l31-17v35L53 85z'],
    ['#ffdf91', 'M29 24l9-4 37 17-10 6z'],
    ['#f4b45d', 'M65 43l10-6v13l-10 6z'],
    ['none', 'M19 43l24 34m-23-21 23-5', '#874e32', 3],
  ],
  stripes: [
    ['#193c40', 'M5 29l12-9h68l10 9v48l-9 6H16L5 74z'],
    ['#f8e5ab', 'M10 30h80v44H10z'],
    [
      '#bd742f',
      'M12 62l19-32h10L15 73h-3zm25 11 25-43h11L48 73zm32 0 20-33v18l-9 15z',
    ],
    [
      'none',
      'M19 47v-9h12m13 0h12m13 0h11v10m0 9v9H69m-13 0H44m-12 0H19v-9',
      ink,
      3,
    ],
  ],
  ring: [
    ['#114047', 'M50 14a36 36 0 1 0 .1 0'],
    ['#ffd16c', 'M50 19a31 31 0 1 0 .1 0'],
    ['#347a70', 'M50 25a25 25 0 1 0 .1 0'],
    [
      '#fff2bc',
      'M39 52V39q0-4 4-3l2 14V34q2-4 5-1l1 16V33q3-3 5 1l1 16 1-12q3-4 5 0l-1 19q-2 13-13 13-7 0-12-7l-7-10q-1-6 4-5z',
    ],
  ],
  light: [
    ['#ffe69045', 'M41 14h18l22 58q-28 18-61 0z'],
    [ink, 'M23 71l27-12 27 12v8L50 90 23 79z'],
    ['#60a898', 'M26 70l24-9 24 9-24 10z'],
    ['#93652f', 'M44 45h13v23l-6 4-7-3z'],
    ['#ffc250', 'M36 33l14-9 15 9-3 21-12 7-12-7z', ink, 3],
    ['#fff6c3', 'M40 33l10 3v17l-8-3z'],
    ['#fff9dc', 'M50 14v-7m22 19 7-5m-50 5-7-5', 'none'],
    ['none', 'M50 15V8m19 17 6-5m-44 6-7-5', '#ffe28b', 3],
  ],
  hole: [
    ['#962d37', 'M6 22l8-6h74l6 8v53l-7 7H13l-7-7z', ink, 3],
    [
      '#252332',
      'M11 23l8-5h8l-8 10zm19 0 7-5h10l-9 10zm22 0 6-5h10l-8 10zm20 0 7-5h8l-6 10zM15 78l8-9h9l-8 10zm24 0 7-9h9l-7 10zm24 0 7-9h9l-7 10z',
    ],
    ['#493549', 'M14 30h71v38H14z'],
    ['#100f20', 'M16 39l53-1 15-8v36H16z'],
  ],
  tank: [
    ['#1b4245', 'M17 71l35-13 35 14-33 16z'],
    ['#37736d', 'M26 34q0-13 22-15t24 12v36q0 12-22 13T26 69z', ink, 2],
    ['#a2e1c6', 'M28 32q-1-9 21-10t21 9q1 9-21 11T28 32z'],
    ['#62bbae', 'M31 40q6 5 13 4v25q-8-1-13-6z'],
    ['#e8d491', 'M26 56q22 13 46-2v6q-22 14-46 2z'],
    ['#326c6b', 'M40 22v-8l15-3 8 4v8l-13 4z'],
    ['#e0f6c8', 'M42 15l13-2 5 3-14 3z'],
  ],
  console: [
    [ink, 'M14 52l22-28 42 6 8 26-9 20-39 9-25-10z'],
    ['#548389', 'M18 53l19-24 35 5-18 26z'],
    ['#99e6c7', 'M29 48l10-14 23 2-10 14z'],
    ['#2d6669', 'M18 57l36 7v16l-35-9z'],
    ['#ffc260', 'M61 58l8-10 7 1-8 12z'],
    ['#a5bfc1', 'M74 34l7 21-6 17-18 7V63z'],
  ],
  pipe: [
    ['none', 'M11 63l15-9V38l15-8 15 9v13l21 10 11-7', ink, 14],
    ['none', 'M11 61l14-9V36l16-9 16 10v13l21 10 10-7', '#80a6a1', 8],
    ['none', 'M20 46l10 4m21-7 11-4', '#f0b564', 5],
    ['none', 'M19 69q17-19 31-5t26 6', '#e0ae54', 2],
  ],
  rock: [
    ['#493d4a', 'M13 71l16-8 49-4 10 12-32 15z'],
    ['#b86153', 'M25 65l9-41 21-15 16 12 10 42-25 15z'],
    ['#ecae80', 'M34 25l21-13 14 10-18 13z'],
    ['#ca8068', 'M34 28l16 9 5 37-26-11z'],
    ['#865650', 'M54 36l15-12 10 36-21 12z'],
    ['#c98e73', 'M29 51l24 9 23-14 2 6-23 14-27-10z'],
  ],
  cactus: [
    ['#584437', 'M18 75l26-8 31 7-14 10z'],
    [
      '#37775a',
      'M44 73V50H30q-7 0-7-9V27q1-7 8-6 4 1 4 7v11h9V19q0-9 9-9t9 9v25h6V31q0-6 6-5 5 0 5 6v17q0 6-7 8H61v16z',
      ink,
      2,
    ],
    ['none', 'M51 21v46m-23-36v11m46-8v13', '#90b86e', 3],
    ['#ffb57c', 'M47 12l-5-8 7 1 4 5 5-6 4 3-5 7z'],
  ],
  rails: [
    ['none', 'M17 39l29 40m-13-52 31 40m-16-53 34 41', '#875b43', 7],
    ['none', 'M13 61l53-40M29 81l57-43', '#284449', 7],
    ['none', 'M13 59l53-40M29 79l57-43', '#bfbdab', 3],
  ],
  tree: [
    ['#325d4d', 'M17 73l32-13 36 11-32 15z'],
    ['#73583f', 'M43 48h13v22l-6 4-7-4z'],
    ['#397d5e', 'M13 42l14-21 21-12 27 9 11 26-18 16-31 3z', ink, 2],
    ['#84bf83', 'M16 40l14-18 18-10 5 20-17 15z'],
    ['#afd491', 'M48 12l25 8-19 10z'],
    ['#64a67c', 'M38 49l16-15 28 10-15 13-25 3z'],
  ],
  planter: [
    ['#ac7056', 'M16 48l36-15 33 12-3 25-30 13-33-12z', ink, 2],
    ['#f4b780', 'M15 47l36-16 35 14-36 15z'],
    ['#705b43', 'M23 46l27-11 26 10-26 10z'],
    [
      '#60ae7f',
      'M49 49Q26 45 26 26q20 1 24 19Q42 22 55 13q13 16-1 33 13-22 24-21-3 18-24 24z',
    ],
    ['none', 'M50 61v16', '#cb8b64', 3],
  ],
} satisfies Record<string, Face[]>;
export type Model = keyof typeof models;
const sprites = new Map<Model, HTMLCanvasElement>();
export function sprite(name: Model) {
  let image = sprites.get(name);
  if (image) return image;
  image = document.createElement('canvas');
  image.width = image.height = 160;
  const ctx = image.getContext('2d')!;
  ctx.scale(1.6, 1.6);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [fill, path, stroke, width] of models[name] as Face[]) {
    const shape = new Path2D(path);
    if (fill !== 'none') {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke && stroke !== 'none') {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width ?? 2;
      ctx.stroke(shape);
    }
  }
  sprites.set(name, image);
  return image;
}
