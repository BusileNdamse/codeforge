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
