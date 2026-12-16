import {
  BillboardServiceArt,
  SocialServiceArt,
  WebServiceArt,
} from "@/components/art/ServiceArt";
import { BrandEmblemSvg as BrandEmblem } from "@/components/BrandEmblem";

type Props = {
  variant: number;
  uid: string;
  className?: string;
  size?: "wide" | "tall" | "square";
};

/* -------------------------------------------------------------------------- */
/*  Bus-shelter lightbox                                                      */
/* -------------------------------------------------------------------------- */

function ShelterArt({ uid }: { uid: string }) {
  return (
    <svg
      className="portfolio-svg"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری ایستگاه تبلیغاتی شهری"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8f7f2" />
          <stop offset="55%" stopColor="#e8e3d5" />
          <stop offset="100%" stopColor="#cfc6b0" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${uid}-bg)`} />
      {/* Skyline ghost */}
      <g fill="#17304f" opacity="0.1">
        <rect x="30" y="150" width="90" height="330" />
        <rect x="140" y="210" width="70" height="270" />
        <rect x="610" y="120" width="100" height="360" />
        <rect x="720" y="200" width="60" height="280" />
        <path d="M336 480 L336 330 Q380 278 424 330 L424 480 Z" />
      </g>
      {/* Ground */}
      <rect y="478" width="800" height="122" fill="#17304f" />
      <path d="M0 478 H800" stroke="#0c2b26" strokeWidth="6" />
      <g stroke="#dcc46e" strokeOpacity="0.45">
        <path d="M60 520 H260 M320 520 H520 M580 520 H760" strokeWidth="3" />
      </g>

      {/* Shelter */}
      <g>
        <rect x="118" y="102" width="438" height="14" fill="#0f2238" />
        <rect x="126" y="116" width="12" height="372" fill="#17304f" />
        <rect x="536" y="116" width="12" height="372" fill="#17304f" />
        <rect
          x="148"
          y="136"
          width="236"
          height="322"
          fill={`url(#${uid}-glass)`}
          stroke="#dcc46e"
          strokeWidth="3"
        />
        <rect
          x="160"
          y="148"
          width="212"
          height="298"
          stroke="#dcc46e"
          strokeOpacity="0.4"
        />
        <g transform="translate(208 186) scale(0.98)">
          <BrandEmblem title="" />
        </g>
        <text
          x="266"
          y="344"
          textAnchor="middle"
          fill="#f6f3ea"
          fontSize="28"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
        >
          کوروش پارس
        </text>
        <path d="M206 362 H326" stroke="#dcc46e" />
        <text
          x="266"
          y="390"
          textAnchor="middle"
          fill="#dcc46e"
          fontSize="13"
          style={{ fontFamily: "var(--font-fa)" }}
        >
          شهر، صحنه‌ی دیده‌شدن شماست
        </text>
        {/* Glass reflection */}
        <path
          d="M180 136 L260 136 L206 458 L148 458 Z"
          fill="#ffffff"
          opacity="0.08"
        />
        {/* Bench */}
        <rect x="398" y="384" width="130" height="10" fill="#b49b48" />
        <rect x="410" y="394" width="8" height="86" fill="#17304f" />
        <rect x="506" y="394" width="8" height="86" fill="#17304f" />
        {/* Roof lights */}
        <rect x="180" y="110" width="40" height="4" fill="#eedb97" />
        <rect x="450" y="110" width="40" height="4" fill="#eedb97" />
      </g>

      {/* Pedestrian silhouettes */}
      <g fill="#0c2b26">
        <circle cx="632" cy="390" r="14" />
        <path d="M616 412 Q632 402 648 412 L652 478 L642 478 L642 440 L638 478 L626 478 L626 440 L622 478 L612 478 Z" />
        <circle cx="688" cy="410" r="11" />
        <path d="M675 428 Q688 420 701 428 L704 478 L696 478 L696 452 L692 478 L684 478 L680 452 L676 478 L668 478 Z" />
      </g>

      {/* Cypress */}
      <path
        d="M86 500 C66 444 70 372 90 318 C112 374 114 446 100 500 Z"
        fill="#0c2b26"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Integrated 360 campaign                                                   */
/* -------------------------------------------------------------------------- */

function CampaignArt({ uid }: { uid: string }) {
  return (
    <svg
      className="portfolio-svg"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری کمپین ۳۶۰ درجه با ترکیب بیلبورد، موبایل و وب‌سایت"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="60%" stopColor="#123a33" />
          <stop offset="100%" stopColor="#071c18" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0" />
          <stop offset="50%" stopColor="#eedb97" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${uid}-bg)`} />
      <g stroke="#dcc46e" strokeOpacity="0.16">
        <circle cx="400" cy="300" r="220" />
        <circle cx="400" cy="300" r="250" />
        <path d="M400 50 V120 M400 480 V550 M150 300 H220 M580 300 H650" />
      </g>

      {/* Main billboard */}
      <g>
        <rect
          x="96"
          y="130"
          width="360"
          height="234"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect x="106" y="140" width="340" height="214" fill="#17304f" />
        <rect
          x="118"
          y="152"
          width="316"
          height="190"
          stroke="#dcc46e"
          strokeOpacity="0.4"
        />
        <g transform="translate(240 168) scale(0.52)">
          <BrandEmblem title="" />
        </g>
        <text
          x="276"
          y="278"
          textAnchor="middle"
          fill="#f6f3ea"
          fontSize="30"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
        >
          یک برند، همه‌جا
        </text>
        <path d="M206 294 H346" stroke="#dcc46e" />
        <text
          x="276"
          y="318"
          textAnchor="middle"
          fill="#dcc46e"
          fontSize="12"
          style={{ fontFamily: "var(--font-fa)" }}
        >
          کمپین ۳۶۰ درجه کوروش پارس
        </text>
        <path
          d="M160 364 L160 520 M392 364 L392 520"
          stroke="#93a2b1"
          strokeWidth="7"
        />
        <rect x="88" y="364" width="376" height="7" fill="#b49b48" />
      </g>

      {/* Social card */}
      <g>
        <rect
          x="500"
          y="98"
          width="230"
          height="178"
          fill="#0b1c2e"
          stroke="#dcc46e"
          strokeOpacity="0.55"
        />
        <rect x="514" y="112" width="202" height="150" fill="#f8f7f2" />
        <circle cx="540" cy="138" r="13" fill="#17304f" />
        <g transform="translate(531 129) scale(0.15)">
          <BrandEmblem title="" />
        </g>
        <rect x="562" y="130" width="70" height="7" fill="#17304f" />
        <rect x="562" y="142" width="44" height="5" fill="#8b97a5" />
        <g>
          <rect x="526" y="166" width="56" height="72" fill="#17304f" />
          <rect x="588" y="166" width="56" height="72" fill="#0c2b26" />
          <rect x="650" y="166" width="54" height="72" fill="#dcc46e" />
          <circle cx="554" cy="198" r="13" stroke="#dcc46e" strokeWidth="1.5" />
          <path
            d="M606 214 Q616 182 626 214"
            stroke="#dcc46e"
            strokeWidth="1.5"
          />
          <path
            d="M664 194 H690 M664 206 H682"
            stroke="#17304f"
            strokeWidth="2"
          />
        </g>
      </g>

      {/* Website card */}
      <g>
        <rect
          x="486"
          y="316"
          width="252"
          height="196"
          fill="#09182a"
          stroke="#dcc46e"
          strokeOpacity="0.55"
        />
        <rect x="486" y="316" width="252" height="26" fill="#0d2036" />
        <circle cx="504" cy="329" r="3.5" fill="#dcc46e" />
        <circle cx="516" cy="329" r="3.5" fill="#f6f3ea" opacity="0.3" />
        <rect x="498" y="354" width="136" height="64" fill="#17304f" />
        <rect x="512" y="368" width="70" height="7" fill="#dcc46e" />
        <rect
          x="512"
          y="382"
          width="100"
          height="5"
          fill="#f6f3ea"
          opacity="0.7"
        />
        <rect x="512" y="398" width="42" height="12" fill="#dcc46e" />
        <rect x="644" y="354" width="82" height="64" fill="#0c2b26" />
        <rect x="498" y="430" width="68" height="62" fill="#f8f7f2" />
        <rect x="574" y="430" width="68" height="62" fill="#f8f7f2" />
        <rect x="650" y="430" width="76" height="62" fill="#f8f7f2" />
      </g>

      {/* Phone */}
      <g>
        <rect
          x="614"
          y="284"
          width="96"
          height="190"
          rx="14"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect x="620" y="292" width="84" height="174" rx="9" fill="#f8f7f2" />
        <rect x="628" y="304" width="68" height="46" fill="#17304f" />
        <g transform="translate(648 312) scale(0.24)">
          <BrandEmblem title="" />
        </g>
        <rect x="628" y="362" width="50" height="6" fill="#17304f" />
        <rect x="628" y="376" width="68" height="36" fill="#0c2b26" />
        <rect x="628" y="420" width="68" height="16" fill="#dcc46e" />
        <rect x="628" y="444" width="40" height="5" fill="#8b97a5" />
      </g>

      <path d="M40 560 H760" stroke={`url(#${uid}-gold)`} strokeWidth="1.5" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Corporate portal                                                          */
/* -------------------------------------------------------------------------- */

function PortalArt({ uid }: { uid: string }) {
  return (
    <svg
      className="portfolio-svg"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری طراحی پرتال شرکتی"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0c2b26" />
          <stop offset="100%" stopColor="#17304f" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${uid}-bg)`} />
      <g stroke="#dcc46e" strokeOpacity="0.14">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M0 ${i * 80 + 20} H800`} />
        ))}
      </g>

      {/* Browser */}
      <g>
        <rect
          x="92"
          y="86"
          width="616"
          height="428"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect x="92" y="86" width="616" height="34" fill="#0d2036" />
        <circle cx="116" cy="103" r="4" fill="#dcc46e" />
        <circle cx="131" cy="103" r="4" fill="#f6f3ea" opacity="0.3" />
        <circle cx="146" cy="103" r="4" fill="#f6f3ea" opacity="0.18" />
        <rect x="104" y="130" width="130" height="372" fill="#0f2238" />
        <g fill="#dcc46e" opacity="0.85">
          <rect x="120" y="154" width="54" height="8" />
          <rect x="120" y="186" width="82" height="6" opacity="0.5" />
          <rect x="120" y="206" width="64" height="6" opacity="0.5" />
          <rect x="120" y="226" width="74" height="6" opacity="0.5" />
          <rect x="120" y="246" width="58" height="6" opacity="0.5" />
        </g>
        <g transform="translate(118 442) scale(0.42)">
          <BrandEmblem title="" />
        </g>

        {/* Main content */}
        <rect x="250" y="146" width="436" height="170" fill="#17304f" />
        <rect x="274" y="172" width="96" height="8" fill="#dcc46e" />
        <rect x="274" y="196" width="236" height="18" fill="#f6f3ea" />
        <rect
          x="274"
          y="224"
          width="186"
          height="18"
          fill="#f6f3ea"
          opacity="0.82"
        />
        <rect
          x="274"
          y="262"
          width="150"
          height="6"
          fill="#f6f3ea"
          opacity="0.4"
        />
        <rect
          x="274"
          y="278"
          width="120"
          height="6"
          fill="#f6f3ea"
          opacity="0.3"
        />
        <rect
          x="552"
          y="170"
          width="110"
          height="122"
          fill="#0c2b26"
          stroke="#dcc46e"
          strokeOpacity="0.4"
        />
        <path
          d="M566 272 L592 240 L612 254 L636 216 L656 234"
          stroke="#dcc46e"
          strokeWidth="2"
        />

        {/* Content cards */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect
              x={250 + (i % 2) * 224}
              y={336 + Math.floor(i / 2) * 78}
              width="210"
              height="64"
              fill="#f8f7f2"
            />
            <rect
              x={264 + (i % 2) * 224}
              y={348 + Math.floor(i / 2) * 78}
              width="32"
              height="32"
              fill={i % 2 ? "#0c2b26" : "#17304f"}
            />
            <rect
              x={306 + (i % 2) * 224}
              y={352 + Math.floor(i / 2) * 78}
              width="106"
              height="7"
              fill="#17304f"
            />
            <rect
              x={306 + (i % 2) * 224}
              y={366 + Math.floor(i / 2) * 78}
              width="76"
              height="5"
              fill="#8b97a5"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function PortfolioArtwork({ variant, uid, className, size }: Props) {
  const key = ((variant % 6) + 6) % 6;
  const fit = size === "wide" ? "slice" : "meet";

  if (key === 0) {
    return <BillboardServiceArt uid={uid} className={className} />;
  }
  if (key === 1) {
    return <SocialServiceArt uid={uid} className={className} fit={fit} />;
  }
  if (key === 2) {
    return <WebServiceArt uid={uid} className={className} fit={fit} />;
  }
  if (key === 3) {
    return <ShelterArt uid={uid} />;
  }
  if (key === 4) {
    return <CampaignArt uid={uid} />;
  }
  return <PortalArt uid={uid} />;
}
