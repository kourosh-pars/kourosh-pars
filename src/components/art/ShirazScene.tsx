type Props = {
  uid?: string;
  className?: string;
};

/**
 * Editorial dawn panorama of Shiraz: mountains, cypress, windcatchers,
 * tiled arches and the Quran Gate — the city as a living brand stage.
 */
export function ShirazScene({ uid = "shiraz", className }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 1000 700"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری از شهر شیراز در سپیده‌دم با کوه‌ها، درختان سرو و معماری تاریخی"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f0e1" />
          <stop offset="42%" stopColor="#eee0bd" />
          <stop offset="76%" stopColor="#d8bd80" />
          <stop offset="100%" stopColor="#b7974f" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7dc" />
          <stop offset="55%" stopColor="#eedb97" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0.25" />
        </radialGradient>
        <linearGradient id={`${uid}-mtn-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4e6479" />
          <stop offset="100%" stopColor="#8d7c5b" />
        </linearGradient>
        <linearGradient id={`${uid}-mtn-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <linearGradient id={`${uid}-cypress`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#164a40" />
          <stop offset="100%" stopColor="#071c18" />
        </linearGradient>
        <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0.05" />
          <stop offset="50%" stopColor="#eedb97" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0.05" />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id={`${uid}-grain`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.05" />
          </feComponentTransfer>
        </filter>
      </defs>

      {/* Sky */}
      <rect width="1000" height="700" fill={`url(#${uid}-sky)`} />

      {/* Sun */}
      <circle
        cx="742"
        cy="214"
        r="180"
        fill="#eedb97"
        opacity="0.35"
        filter={`url(#${uid}-blur)`}
      />
      <circle cx="742" cy="214" r="98" fill={`url(#${uid}-sun)`} />
      <circle cx="742" cy="214" r="124" stroke="#ffffff" strokeOpacity="0.35" />
      <circle cx="742" cy="214" r="154" stroke="#ffffff" strokeOpacity="0.18" />

      {/* Distant birds */}
      <g
        stroke="#17304f"
        strokeOpacity="0.4"
        strokeWidth="1.4"
        strokeLinecap="round"
      >
        <path d="M566 132 Q574 124 582 132 Q590 124 598 132" />
        <path d="M628 104 Q634 98 640 104 Q646 98 652 104" />
        <path d="M508 168 Q514 162 520 168 Q526 162 532 168" />
      </g>

      {/* Far mountain range */}
      <path
        d="M0 452 L72 386 L128 420 L206 330 L268 392 L342 344 L412 400 L486 312 L556 372 L630 322 L704 380 L782 318 L852 372 L922 338 L1000 390 L1000 560 L0 560 Z"
        fill={`url(#${uid}-mtn-far)`}
        opacity="0.72"
      />
      {/* Near mountain range */}
      <path
        d="M0 500 L88 444 L166 478 L252 414 L330 470 L414 430 L492 482 L574 426 L654 474 L738 432 L816 480 L902 438 L1000 486 L1000 620 L0 620 Z"
        fill={`url(#${uid}-mtn-near)`}
      />

      {/* Warm atmospheric band */}
      <rect
        y="470"
        width="1000"
        height="70"
        fill="#dcc46e"
        opacity="0.14"
        filter={`url(#${uid}-blur)`}
      />

      {/* City silhouette — domes, minarets, windcatchers */}
      <g fill="#0c2b26">
        {/* Dome */}
        <path d="M262 560 L262 508 Q308 452 354 508 L354 560 Z" />
        <rect x="248" y="544" width="120" height="20" />
        <path d="M308 452 L308 428" stroke="#dcc46e" strokeWidth="2" />
        {/* Minarets */}
        <rect x="214" y="466" width="12" height="98" />
        <path d="M214 466 L220 446 L226 466 Z" />
        <rect x="378" y="490" width="11" height="74" />
        <path d="M378 490 L383.5 474 L389 490 Z" />
        {/* Windcatcher (badgir) */}
        <rect x="452" y="470" width="46" height="94" />
        <path d="M452 470 L475 452 L498 470 Z" />
        <g stroke="#dcc46e" strokeOpacity="0.55" strokeWidth="2">
          <path d="M462 480 L462 556 M470 480 L470 556 M478 480 L478 556 M486 480 L486 556" />
        </g>
        {/* Low fabric of the old city */}
        <rect x="512" y="516" width="74" height="48" />
        <rect x="590" y="500" width="58" height="64" />
        <rect x="652" y="526" width="88" height="38" />
        <rect x="744" y="506" width="52" height="58" />
        <rect x="800" y="534" width="120" height="30" />
        <path d="M870 534 L870 494 L892 494 L892 534 Z" />
        <path d="M862 494 L881 476 L900 494 Z" />
        {/* Engraved arch hints on old city */}
        <g stroke="#dcc46e" strokeOpacity="0.45" strokeWidth="1.4">
          <path d="M526 564 L526 538 Q540 524 554 538 L554 564" />
          <path d="M602 564 L602 532 Q618 518 634 532 L634 564" />
        </g>
      </g>

      {/* Foreground ground plane */}
      <rect y="556" width="1000" height="144" fill="#071c18" />
      <path d="M0 556 L1000 556" stroke="#dcc46e" strokeOpacity="0.35" />
      {/* Street reflection */}
      <path
        d="M340 594 Q620 574 1000 596 L1000 618 Q640 602 328 618 Z"
        fill={`url(#${uid}-water)`}
      />

      {/* Cypress trees */}
      <g fill={`url(#${uid}-cypress)`}>
        <path d="M110 700 C74 612 82 500 112 412 C144 500 146 616 122 700 Z" />
        <path d="M168 700 C144 636 150 558 172 494 C194 560 196 640 180 700 Z" />
        <path d="M206 700 C190 654 194 596 210 556 C226 598 226 658 216 700 Z" />
        <path d="M910 700 C882 628 888 534 914 460 C942 536 944 630 922 700 Z" />
        <path d="M962 700 C944 646 948 576 966 528 C984 578 986 648 974 700 Z" />
      </g>
      <g stroke="#dcc46e" strokeOpacity="0.22">
        <path d="M112 430 C118 520 116 610 112 690" />
        <path d="M914 476 C920 558 918 632 914 690" />
      </g>

      {/* Quran Gate inspired arch on the right */}
      <g>
        <path
          d="M686 700 L686 470 Q686 398 764 362 Q842 398 842 470 L842 700"
          fill="#0a211d"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <path
          d="M714 700 L714 486 Q714 430 764 404 Q814 430 814 486 L814 700"
          fill="#071c18"
          stroke="#dcc46e"
          strokeOpacity="0.45"
        />
        <path
          d="M764 404 L764 470 M764 500 L764 700"
          stroke="#dcc46e"
          strokeOpacity="0.3"
        />
        <path
          d="M686 470 L686 430 L718 430 M842 470 L842 430 L810 430"
          stroke="#dcc46e"
          strokeOpacity="0.7"
        />
        {/* Lantern */}
        <path d="M764 362 L764 320" stroke="#dcc46e" strokeWidth="1.6" />
        <path d="M752 336 L776 336 L770 316 L758 316 Z" fill="#eedb97" />
        <circle
          cx="764"
          cy="328"
          r="24"
          fill="#eedb97"
          opacity="0.25"
          filter={`url(#${uid}-blur)`}
        />
      </g>

      {/* Gold frame ticks */}
      <g stroke="#dcc46e" strokeOpacity="0.8">
        <path d="M28 28 L28 78 M28 28 L78 28" strokeWidth="1.5" />
        <path d="M972 672 L972 622 M972 672 L922 672" strokeWidth="1.5" />
      </g>

      <rect
        width="1000"
        height="700"
        filter={`url(#${uid}-grain)`}
        opacity="0.55"
      />
    </svg>
  );
}
