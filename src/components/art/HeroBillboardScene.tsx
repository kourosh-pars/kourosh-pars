import { BrandEmblemSvg as BrandEmblem } from "@/components/BrandEmblem";

type Props = {
  uid?: string;
  className?: string;
};

/**
 * Cinematic hero scene: an elevated billboard overlooking Shiraz at dusk.
 * Entirely vector so it stays crisp at any size and needs no external assets.
 */
export function HeroBillboardScene({ uid = "hero", className }: Props) {
  const buildings = [
    { x: 0, w: 58, h: 100 },
    { x: 56, w: 42, h: 138 },
    { x: 96, w: 66, h: 86 },
    { x: 160, w: 38, h: 122 },
    { x: 196, w: 70, h: 96 },
    { x: 264, w: 44, h: 150 },
    { x: 306, w: 56, h: 112 },
    { x: 360, w: 48, h: 132 },
    { x: 406, w: 66, h: 104 },
    { x: 470, w: 40, h: 144 },
    { x: 508, w: 62, h: 118 },
    { x: 568, w: 50, h: 154 },
    { x: 616, w: 62, h: 110 },
    { x: 676, w: 48, h: 136 },
  ];

  const stars = [
    [64, 70],
    [150, 42],
    [232, 96],
    [310, 58],
    [402, 112],
    [486, 48],
    [566, 92],
    [640, 40],
    [676, 130],
    [110, 150],
    [360, 168],
    [618, 190],
  ];

  return (
    <svg
      className={className}
      viewBox="0 0 720 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری تابلو تبلیغاتی کوروش پارس در شهر شیراز در غروب"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1b2e" />
          <stop offset="38%" stopColor="#17304f" />
          <stop offset="68%" stopColor="#1c4550" />
          <stop offset="84%" stopColor="#0c2b26" />
          <stop offset="100%" stopColor="#071c18" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eedb97" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#dcc46e" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="55%" stopColor="#0f2a45" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f3ea" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#f6f3ea" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-street`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c2b26" />
          <stop offset="100%" stopColor="#050f0d" />
        </linearGradient>
        <linearGradient id={`${uid}-trail`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0" />
          <stop offset="50%" stopColor="#eedb97" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-mountain`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d3c58" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id={`${uid}-noise`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.05" />
          </feComponentTransfer>
        </filter>
      </defs>

      {/* Sky */}
      <rect width="720" height="800" fill={`url(#${uid}-sky)`} />

      {/* Stars */}
      <g fill="#f6f3ea">
        {stars.map(([x, y], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={index % 4 === 0 ? 1.4 : 0.9}
            opacity={0.35 + (index % 3) * 0.18}
          />
        ))}
      </g>

      {/* Moon / sun disc */}
      <circle cx="548" cy="212" r="170" fill={`url(#${uid}-glow)`} />
      <circle cx="548" cy="212" r="96" fill="#dcc46e" opacity="0.92" />
      <circle cx="548" cy="212" r="112" stroke="#dcc46e" strokeOpacity="0.4" />
      <circle cx="548" cy="212" r="132" stroke="#dcc46e" strokeOpacity="0.2" />
      <circle cx="548" cy="212" r="158" stroke="#dcc46e" strokeOpacity="0.1" />

      {/* Far mountains */}
      <path
        d="M0 500 L64 438 L120 468 L188 398 L252 452 L318 408 L388 460 L458 402 L522 446 L590 388 L654 440 L720 406 L720 620 L0 620 Z"
        fill={`url(#${uid}-mountain)`}
        opacity="0.9"
      />
      <path
        d="M0 540 L78 486 L146 514 L214 464 L286 506 L356 470 L430 512 L504 462 L574 502 L648 470 L720 504 L720 640 L0 640 Z"
        fill="#0c2b26"
        opacity="0.95"
      />

      {/* Subtle geometric brand lines in the sky */}
      <g stroke="#dcc46e" strokeOpacity="0.18">
        <path d="M36 620 L36 130" />
        <path d="M60 620 L60 190" />
        <path d="M684 620 L684 160" />
        <path d="M36 130 L48 112 L60 190" />
      </g>

      {/* City skyline */}
      <g>
        {buildings.map((building, index) => {
          const y = 620 - building.h;
          return (
            <g key={index}>
              <rect
                x={building.x}
                y={y}
                width={building.w}
                height={building.h}
                fill={index % 3 === 0 ? "#0d2238" : "#0a1c30"}
              />
              {Array.from({ length: Math.floor(building.h / 22) }, (_, row) =>
                Array.from(
                  { length: Math.floor(building.w / 16) },
                  (_, col) => {
                    const lit = (row * 7 + col * 3 + index) % 4 === 0;
                    return lit ? (
                      <rect
                        key={`${row}-${col}`}
                        x={building.x + 7 + col * 16}
                        y={y + 12 + row * 22}
                        width="6"
                        height="9"
                        fill="#dcc46e"
                        opacity="0.55"
                      />
                    ) : null;
                  },
                ),
              )}
            </g>
          );
        })}

        {/* Dome + minaret silhouette (Shiraz architectural hint) */}
        <g fill="#0a1c30">
          <path d="M236 620 L236 566 Q270 522 304 566 L304 620 Z" />
          <rect x="220" y="596" width="100" height="24" />
          <rect x="204" y="528" width="10" height="92" />
          <path d="M204 528 L209 512 L214 528 Z" />
          <rect x="326" y="546" width="9" height="74" />
          <path d="M326 546 L330.5 532 L335 546 Z" />
        </g>
        <g stroke="#dcc46e" strokeOpacity="0.5">
          <path d="M270 522 L270 502" />
          <path d="M244 620 Q244 572 270 556 Q296 572 296 620" />
        </g>
      </g>

      {/* Ground / street */}
      <rect y="620" width="720" height="180" fill={`url(#${uid}-street)`} />
      <path d="M0 620 L720 620" stroke="#dcc46e" strokeOpacity="0.35" />

      {/* Billboards in background */}
      <g opacity="0.7">
        <rect
          x="92"
          y="474"
          width="92"
          height="52"
          fill="#0f2740"
          stroke="#dcc46e"
          strokeOpacity="0.35"
        />
        <rect x="102" y="484" width="72" height="34" fill="#17304f" />
        <path
          d="M118 526 L118 566 M158 526 L158 566"
          stroke="#8fa1b2"
          strokeOpacity="0.5"
          strokeWidth="3"
        />
        <rect
          x="576"
          y="462"
          width="104"
          height="58"
          fill="#0f2740"
          stroke="#dcc46e"
          strokeOpacity="0.35"
        />
        <rect x="586" y="472" width="84" height="38" fill="#123a33" />
        <path
          d="M604 520 L604 564 M668 520 L668 564"
          stroke="#8fa1b2"
          strokeOpacity="0.5"
          strokeWidth="3"
        />
      </g>

      {/* Light beams */}
      <polygon
        points="210,120 300,120 250,470 170,470"
        fill={`url(#${uid}-beam)`}
        opacity="0.45"
      />
      <polygon
        points="610,120 700,120 660,470 580,470"
        fill={`url(#${uid}-beam)`}
        opacity="0.4"
      />

      {/* Main hero billboard */}
      <g>
        {/* Structure */}
        <path
          d="M268 442 L268 634 M544 442 L544 634"
          stroke="#8a99a8"
          strokeWidth="7"
        />
        <path
          d="M268 520 L544 520 M268 570 L544 570"
          stroke="#7b8a99"
          strokeWidth="3"
          opacity="0.7"
        />
        <path
          d="M268 500 L330 442 M544 500 L482 442"
          stroke="#8a99a8"
          strokeWidth="3"
          opacity="0.65"
        />
        {/* Catwalk */}
        <rect
          x="250"
          y="426"
          width="312"
          height="7"
          fill="#b49b48"
          opacity="0.9"
        />
        <path
          d="M262 426 L262 410 M550 426 L550 410 M406 426 L406 410"
          stroke="#dcc46e"
          strokeWidth="1.5"
          opacity="0.6"
        />
        {/* Frame */}
        <rect
          x="224"
          y="176"
          width="364"
          height="256"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect
          x="232"
          y="184"
          width="348"
          height="240"
          fill={`url(#${uid}-screen)`}
          stroke="#eedb97"
          strokeOpacity="0.35"
        />
        {/* Inner gold frame */}
        <rect
          x="242"
          y="194"
          width="328"
          height="220"
          stroke="#dcc46e"
          strokeOpacity="0.45"
        />

        {/* Ad content */}
        <g transform="translate(376 208) scale(0.46)">
          <BrandEmblem className="" title="نشان کوروش پارس" />
        </g>
        <text
          x="406"
          y="300"
          textAnchor="middle"
          fill="#f6f3ea"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
          fontSize="34"
        >
          کوروش پارس
        </text>
        <path d="M336 318 L476 318" stroke="#dcc46e" strokeWidth="1" />
        <text
          x="406"
          y="344"
          textAnchor="middle"
          fill="#dcc46e"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 500 }}
          fontSize="14"
        >
          شهر، صحنه‌ی دیده‌شدن شماست
        </text>
        <text
          x="406"
          y="374"
          textAnchor="middle"
          fill="#f6f3ea"
          fillOpacity="0.55"
          style={{ fontFamily: "var(--font-latin)", letterSpacing: "4px" }}
          fontSize="10"
        >
          SHIRAZ · OUTDOOR ADVERTISING
        </text>

        {/* Corner accents */}
        <path
          d="M224 204 L224 176 L252 176 M588 176 L560 176 M588 176 L588 204"
          stroke="#dcc46e"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M224 404 L224 432 L252 432 M588 432 L560 432 M588 432 L588 404"
          stroke="#dcc46e"
          strokeWidth="2"
          fill="none"
        />
      </g>

      {/* Foreground cypress trees */}
      <g fill="#06140f">
        <path d="M90 800 C68 740 72 660 94 592 C116 660 118 744 98 800 Z" />
        <path
          d="M132 800 C116 752 120 692 136 640 C152 694 154 756 140 800 Z"
          opacity="0.92"
        />
        <path d="M636 800 C612 730 618 648 646 574 C674 648 674 740 654 800 Z" />
        <path
          d="M604 800 C590 760 592 708 606 668 C620 710 620 764 612 800 Z"
          opacity="0.9"
        />
      </g>
      <g stroke="#dcc46e" strokeOpacity="0.2">
        <path d="M94 604 C98 668 98 732 96 794" />
        <path d="M646 588 C652 660 652 736 648 794" />
      </g>

      {/* Street light trails */}
      <path
        d="M14 702 C168 682 284 700 410 694 C520 688 612 700 720 682"
        stroke={`url(#${uid}-trail)`}
        strokeWidth="3"
      />
      <path
        d="M0 732 C140 706 274 728 420 718 C552 710 646 728 720 718"
        stroke="#dcc46e"
        strokeWidth="1.4"
        opacity="0.55"
      />
      <path
        d="M60 766 C210 746 360 760 720 742"
        stroke="#f6f3ea"
        strokeWidth="0.9"
        opacity="0.2"
      />

      {/* Street lamp */}
      <g stroke="#dcc46e" strokeOpacity="0.65">
        <path d="M676 648 L676 780" strokeWidth="2" />
        <path d="M676 648 Q676 630 652 630" strokeWidth="2" />
      </g>
      <circle cx="650" cy="632" r="5" fill="#eedb97" />
      <circle
        cx="650"
        cy="632"
        r="26"
        fill="#eedb97"
        opacity="0.16"
        filter={`url(#${uid}-soft)`}
      />

      {/* Vignette + grain */}
      <rect width="720" height="800" fill="#061019" opacity="0.12" />
      <rect
        width="720"
        height="800"
        filter={`url(#${uid}-noise)`}
        opacity="0.5"
      />
    </svg>
  );
}
