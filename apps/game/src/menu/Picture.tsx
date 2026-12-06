import { BlockIcon } from '../blocks/BlockIcon';
import type { ComponentProps } from 'react';
export type Icon = ComponentProps<typeof BlockIcon>['name'];
export function Picture({ icon, label }: { icon: Icon; label: string }) {
  return (
    <>
      <BlockIcon name={icon} />
      <span
        data-icon-action={icon === 'back' ? 'back' : undefined}
        className={icon === 'back' ? 'sr-only' : 'picture-label'}
      >
        {label}
      </span>
    </>
  );
}
export function AirshipScene() {
  return (
    <svg
      className="airship-scene"
      viewBox="0 0 400 260"
      role="presentation"
      aria-hidden="true"
    >
      <g stroke="#253b48" strokeWidth="3" strokeLinejoin="round">
        <path
          d="M33 210q151-39 327-4l-52 27-38 2-39 23-36-15-33 8-45-22-38-1z"
          fill="#916c68"
        />
        <ellipse cx="193" cy="206" rx="160" ry="19" fill="#94be86" />
        <path d="M80 195v-47l52-28 54 24v51z" fill="#efbc79" />
        <path d="m70 150 62-43 65 39-11 11-54-30-52 33z" fill="#477b82" />
        <path d="M97 193v-33l16-8v40zm51-51 21 10v15l-21-9z" fill="#244e62" />
        <path d="M194 201v-78h37v80z" fill="#c28d64" />
        <ellipse cx="212" cy="121" rx="24" ry="9" fill="#e4d0a0" />
        <path d="M209 113v-18m-10 11h20" stroke="#ffda75" />
        <g transform="translate(212 12) rotate(-8 64 48)">
          <path d="m17 38-17-9 5 35 19-7" fill="#e8845e" />
          <ellipse cx="68" cy="41" rx="57" ry="29" fill="#f2b250" />
          <path
            d="M22 37q40-29 90-6M18 49q48 17 103-7m-73-25q-12 27 4 48m30-48q14 23 1 48"
            fill="none"
            stroke="#b46c47"
          />
          <path d="m49 67 7 18m31-19-8 18" fill="none" />
          <path d="m40 81 56-2-11 16-33 1z" fill="#4a9393" />
        </g>
        <g transform="translate(37 47) rotate(-10)">
          <path
            d="m-7 1-4-12 12 9q17-7 28 4l9-8-2 16q-3 20-25 17T-7 1z"
            fill="#aa78b5"
          />
          <path d="m0 7 8 2m8 0 9-5" strokeWidth="5" />
        </g>
      </g>
      <path
        d="M5 76q11-15 24-8 9-20 24-7 18-8 26 9 12-1 22 8z"
        fill="#ffecd3"
      />
    </svg>
  );
}

export function GarageWall() {
  return (
    <svg className="garage-wall" viewBox="0 0 360 220" aria-hidden="true">
      <g stroke="#203f49" strokeWidth="3" strokeLinejoin="round">
        <rect x="8" y="18" width="83" height="66" rx="9" fill="#81b6b7" />
        <path d="m19 71 27-34 8 13 12-16 16 38" fill="#438087" />
        <path d="M49 18v66M9 50h81" fill="none" />
        <path d="M14 128h67v8H14z" fill="#cf975f" />
        <path
          d="M21 127v-19h12v19m9 0v-34h12v34m9 0v-23h10v23"
          fill="#f5c765"
        />
        <rect x="272" y="38" width="76" height="82" rx="6" fill="#456c6b" />
        <g fill="none" stroke="#f1c484" strokeWidth="5">
          <path d="m291 91 13-24q-9-6-3-13l4 7 7-3 1-7q7 11-4 18l-12 25z" />
          <path d="M327 63v29m-6-29h12" />
        </g>
        <path d="M278 151h63v9h-63zm-1 10v23m59-23v23" fill="#c49c6e" />
      </g>
    </svg>
  );
}
