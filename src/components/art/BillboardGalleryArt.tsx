import { BrandEmblemSvg as BrandEmblem } from "@/components/BrandEmblem";
import type { BillboardImageKind } from "@/lib/types";

type Props = {
  uid: string;
  code: string;
  title: string;
  variant: number;
  kind: BillboardImageKind;
};

const PALETTES = [
  {
    skyTop: "#0b1c2f",
    skyMid: "#17304f",
    skyBottom: "#2a4a63",
    sun: "#dcc46e",
    city: "#0a1728",
    ground: "#06120f",
    glow: "#dcc46e",
  },
  {
    skyTop: "#0c2b26",
    skyMid: "#16443c",
    skyBottom: "#b79d5a",
    sun: "#eedb97",
    city: "#071c18",
    ground: "#04100d",
    glow: "#eedb97",
  },
  {
    skyTop: "#17304f",
    skyMid: "#3e4a5c",
    skyBottom: "#d9bd7c",
    sun: "#fff1c4",
    city: "#12243a",
    ground: "#0a1829",
    glow: "#eedb97",
  },
  {
    skyTop: "#071c18",
    skyMid: "#123a33",
    skyBottom: "#1f4d5b",
    sun: "#dcc46e",
    city: "#071b1a",
    ground: "#050f0d",
    glow: "#dcc46e",
  },
];

function AdContent({
  x,
  y,
  w,
  h,
  uid,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  uid: string;
}) {
  const cx = x + w / 2;
  const scale = Math.min(w / 620, h / 340);
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${uid}-ad)`} />
      <rect
        x={x + 6}
        y={y + 6}
        width={w - 12}
        height={h - 12}
        stroke="#dcc46e"
        strokeOpacity="0.5"
      />
      <g
        transform={`translate(${cx - 60 * scale} ${y + h * 0.1}) scale(${scale * 0.95})`}
      >
        <BrandEmblem title="" />
      </g>
      <text
        x={cx}
        y={y + h * 0.56}
        textAnchor="middle"
        fill="#f6f3ea"
        fontSize={Math.max(13, 34 * scale)}
        style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
      >
        کوروش پارس
      </text>
      <path
        d={`M${cx - w * 0.22} ${y + h * 0.64} H${cx + w * 0.22}`}
        stroke="#dcc46e"
        strokeWidth="1"
      />
      <text
        x={cx}
        y={y + h * 0.76}
        textAnchor="middle"
        fill="#dcc46e"
        fontSize={Math.max(8, 13 * scale)}
        style={{ fontFamily: "var(--font-fa)" }}
      >
        شهر، صحنه‌ی دیده‌شدن شماست
      </text>
      <text
        x={cx}
        y={y + h * 0.9}
        textAnchor="middle"
        fill="#f6f3ea"
        fillOpacity="0.55"
        fontSize={Math.max(6, 8 * scale)}
        style={{ fontFamily: "var(--font-latin)", letterSpacing: "3px" }}
      >
        SHIRAZ · KOUROSH PARS
      </text>
    </>
  );
}

export function BillboardGalleryArt({
  uid,
  code,
  title,
  variant,
  kind,
}: Props) {
  const palette =
    PALETTES[((variant % PALETTES.length) + PALETTES.length) % PALETTES.length];

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${title} — نمای ${kind === "main" ? "اصلی" : kind === "front" ? "روبه‌رو" : kind === "side" ? "کناری" : "محیطی"} (تصویرسازی نمونه)`}
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="58%" stopColor={palette.skyMid} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.glow} stopOpacity="0.8" />
          <stop offset="100%" stopColor={palette.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-ad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="55%" stopColor="#12344a" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f3ea" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f6f3ea" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="500" fill={`url(#${uid}-sky)`} />
      <circle
        cx={kind === "context" ? 660 : 560}
        cy="128"
        r="160"
        fill={`url(#${uid}-glow)`}
      />
      <circle
        cx={kind === "context" ? 660 : 560}
        cy="128"
        r="64"
        fill={palette.sun}
        opacity="0.9"
      />
      <circle
        cx={kind === "context" ? 660 : 560}
        cy="128"
        r="82"
        stroke={palette.sun}
        strokeOpacity="0.35"
      />
      <circle
        cx={kind === "context" ? 660 : 560}
        cy="128"
        r="104"
        stroke={palette.sun}
        strokeOpacity="0.16"
      />

      {/* Distant mountains */}
      <path
        d="M0 318 L84 270 L150 296 L240 244 L320 284 L410 252 L494 290 L580 248 L664 286 L740 260 L800 282 L800 420 L0 420 Z"
        fill={palette.city}
        opacity="0.75"
      />
      {/* City silhouette */}
      <g fill={palette.city}>
        <rect x="0" y="322" width="58" height="120" />
        <rect x="60" y="346" width="44" height="96" />
        <rect x="106" y="306" width="52" height="136" />
        <rect x="162" y="340" width="66" height="102" />
        <rect x="640" y="330" width="50" height="112" />
        <rect x="694" y="302" width="54" height="140" />
        <rect x="750" y="342" width="50" height="100" />
        <path d="M470 442 L470 388 Q502 344 534 388 L534 442 Z" />
        <rect x="452" y="416" width="100" height="26" />
        <rect x="438" y="354" width="9" height="88" />
        <path d="M438 354 L442.5 338 L447 354 Z" />
      </g>
      <g fill={palette.sun} opacity="0.5">
        <rect x="18" y="338" width="6" height="8" />
        <rect x="118" y="322" width="6" height="8" />
        <rect x="138" y="346" width="6" height="8" />
        <rect x="706" y="320" width="6" height="8" />
        <rect x="762" y="358" width="6" height="8" />
      </g>

      {/* Ground */}
      <rect y="424" width="800" height="76" fill={palette.ground} />
      <path d="M0 424 H800" stroke="#dcc46e" strokeOpacity="0.4" />

      {kind === "main" && (
        <>
          {/* Beams */}
          <polygon
            points="220,80 262,80 236,360 170,360"
            fill={`url(#${uid}-beam)`}
          />
          <polygon
            points="548,80 590,80 626,360 560,360"
            fill={`url(#${uid}-beam)`}
            opacity="0.75"
          />

          {/* Billboard */}
          <rect
            x="168"
            y="96"
            width="440"
            height="276"
            fill="#09182a"
            stroke="#dcc46e"
            strokeWidth="2.5"
          />
          <rect x="180" y="108" width="416" height="252" fill="#0b1c2c" />
          <AdContent x={180} y={108} w={416} h={252} uid={uid} />
          <rect x="160" y="372" width="456" height="8" fill="#b49b48" />
          <path
            d="M190 372 L190 356 M586 372 L586 356 M388 372 L388 356"
            stroke="#dcc46e"
            strokeOpacity="0.6"
          />
          <path
            d="M256 380 L256 500 M520 380 L520 500"
            stroke="#93a2b1"
            strokeWidth="10"
          />
          <path
            d="M256 420 L520 420 M256 456 L520 456"
            stroke="#7e8d9c"
            strokeWidth="4"
            opacity="0.7"
          />
          <path
            d="M256 408 L318 380 M520 408 L458 380"
            stroke="#93a2b1"
            strokeWidth="3"
            opacity="0.7"
          />

          {/* Cypress + street trails */}
          <path
            d="M96 500 C72 438 78 364 100 306 C124 364 126 440 112 500 Z"
            fill="#06140f"
          />
          <path
            d="M700 500 C678 444 684 378 704 326 C726 380 728 446 716 500 Z"
            fill="#06140f"
          />
          <path
            d="M20 462 C190 452 420 464 780 450"
            stroke="#eedb97"
            strokeWidth="2"
            opacity="0.45"
          />

          {/* Code plate */}
          <text
            x="588"
            y="94"
            textAnchor="end"
            fill="#dcc46e"
            fontSize="11"
            style={{ fontFamily: "var(--font-latin)", letterSpacing: "3px" }}
          >
            {code}
          </text>
        </>
      )}

      {kind === "front" && (
        <>
          {/* Building sides framing */}
          <rect
            x="0"
            y="120"
            width="86"
            height="304"
            fill="#0b1a2b"
            opacity="0.85"
          />
          <rect
            x="714"
            y="90"
            width="86"
            height="334"
            fill="#0b1a2b"
            opacity="0.85"
          />
          <g stroke="#dcc46e" strokeOpacity="0.25">
            <path d="M20 150 H64 M20 180 H64 M20 210 H64 M20 240 H64 M20 270 H64 M20 300 H64" />
            <path d="M736 120 H780 M736 150 H780 M736 180 H780 M736 210 H780 M736 240 H780 M736 270 H780" />
          </g>

          {/* Front-on screen */}
          <rect
            x="150"
            y="92"
            width="500"
            height="300"
            fill="#09182a"
            stroke="#dcc46e"
            strokeWidth="3"
          />
          <rect x="162" y="104" width="476" height="276" fill="#0b1c2c" />
          <AdContent x={162} y={104} w={476} h={276} uid={uid} />

          {/* Spotlights */}
          <g>
            <rect
              x="196"
              y="70"
              width="46"
              height="14"
              fill="#17304f"
              stroke="#dcc46e"
              strokeOpacity="0.6"
            />
            <rect
              x="558"
              y="70"
              width="46"
              height="14"
              fill="#17304f"
              stroke="#dcc46e"
              strokeOpacity="0.6"
            />
            <path
              d="M198 70 L176 20 M240 70 L262 20 M560 70 L538 20 M602 70 L624 20"
              stroke="#dcc46e"
              strokeOpacity="0.5"
            />
            <rect x="188" y="64" width="62" height="8" fill="#eedb97" />
            <rect x="550" y="64" width="62" height="8" fill="#eedb97" />
          </g>

          {/* Catwalk */}
          <rect x="142" y="392" width="516" height="9" fill="#b49b48" />
          <path
            d="M166 392 L166 374 M634 392 L634 374 M400 392 L400 374"
            stroke="#dcc46e"
            strokeOpacity="0.6"
          />
          <path
            d="M240 401 L240 500 M560 401 L560 500"
            stroke="#93a2b1"
            strokeWidth="11"
          />
          <path
            d="M240 440 L560 440 M240 470 L560 470"
            stroke="#7e8d9c"
            strokeWidth="4"
            opacity="0.7"
          />
          <path
            d="M240 428 L310 401 M560 428 L490 401"
            stroke="#93a2b1"
            strokeWidth="3"
            opacity="0.7"
          />
        </>
      )}

      {kind === "side" && (
        <>
          {/* Perspective building / wall */}
          <polygon points="0,330 140,250 140,470 0,500" fill="#0b1a2b" />
          <polygon
            points="0,330 140,250 140,262 0,344"
            fill="#dcc46e"
            opacity="0.25"
          />

          {/* Side view billboard (angled) */}
          <polygon
            points="254,128 626,180 626,392 254,362"
            fill="#09182a"
            stroke="#dcc46e"
            strokeWidth="2.5"
          />
          <polygon
            points="272,146 610,196 610,376 272,350"
            fill="#0b1c2c"
            stroke="#dcc46e"
            strokeOpacity="0.4"
          />
          <polygon
            points="272,146 610,196 610,376 272,350"
            fill={`url(#${uid}-ad)`}
            opacity="0.96"
          />
          <g transform="translate(415 186) scale(0.62)">
            <BrandEmblem title="" />
          </g>
          <text
            x="452"
            y="294"
            textAnchor="middle"
            fill="#f6f3ea"
            fontSize="28"
            style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
          >
            کوروش پارس
          </text>
          <text
            x="452"
            y="326"
            textAnchor="middle"
            fill="#dcc46e"
            fontSize="12"
            style={{ fontFamily: "var(--font-fa)" }}
          >
            تبلیغات محیطی شیراز
          </text>

          {/* Truss / rear structure */}
          <g stroke="#93a2b1" strokeWidth="4">
            <path d="M626 180 L676 208 L676 400 L626 392" />
            <path
              d="M626 180 L676 208 M626 230 L676 258 M626 282 L676 310 M626 332 L676 360 M626 374 L676 400"
              opacity="0.6"
            />
            <path
              d="M676 208 L626 230 M676 258 L626 282 M676 310 L626 332 M676 360 L626 374"
              opacity="0.5"
            />
            <path d="M640 392 L640 500 M664 400 L664 500" strokeWidth="8" />
          </g>
          <path
            d="M288 360 L288 500 M588 388 L588 500"
            stroke="#93a2b1"
            strokeWidth="7"
          />
        </>
      )}

      {kind === "context" && (
        <>
          {/* Wide street perspective */}
          <polygon points="0,440 800,440 800,500 0,500" fill={palette.ground} />
          <polygon
            points="280,424 520,424 700,500 100,500"
            fill="#102033"
            opacity="0.75"
          />
          <g stroke="#dcc46e" strokeOpacity="0.55" strokeWidth="2">
            <path d="M400 430 L400 452" />
            <path d="M380 468 L380 486" />
            <path d="M345 500 L345 520" />
          </g>

          {/* Sidewalk */}
          <polygon points="0,424 800,424 800,444 0,444" fill="#0f2238" />
          <path d="M0 424 H800" stroke="#dcc46e" strokeOpacity="0.35" />

          {/* Billboard on the right */}
          <g>
            <rect
              x="486"
              y="136"
              width="268"
              height="168"
              fill="#09182a"
              stroke="#dcc46e"
              strokeWidth="2"
            />
            <rect x="494" y="144" width="252" height="152" fill="#0b1c2c" />
            <AdContent x={494} y={144} w={252} h={152} uid={uid} />
            <path
              d="M540 304 L540 424 M700 304 L700 424"
              stroke="#93a2b1"
              strokeWidth="6"
            />
            <path
              d="M540 344 L700 344 M540 380 L700 380"
              stroke="#7e8d9c"
              strokeWidth="3"
              opacity="0.7"
            />
          </g>

          {/* Street lamps */}
          <g stroke="#dcc46e" strokeOpacity="0.6">
            <path
              d="M220 300 L220 430 M220 300 Q220 282 196 282"
              strokeWidth="2"
            />
            <path d="M62 330 L62 440 M62 330 Q62 312 38 312" strokeWidth="2" />
          </g>
          <circle cx="194" cy="284" r="5" fill="#eedb97" />
          <circle cx="36" cy="314" r="5" fill="#eedb97" />

          {/* Cars */}
          <g>
            <rect
              x="196"
              y="404"
              width="112"
              height="34"
              rx="8"
              fill="#17304f"
              stroke="#dcc46e"
              strokeOpacity="0.35"
            />
            <path d="M214 404 L228 388 L282 388 L296 404 Z" fill="#17304f" />
            <path
              d="M236 392 L248 394 L248 404 L224 404 Z"
              fill="#e8e3d2"
              opacity="0.35"
            />
            <circle cx="220" cy="440" r="10" fill="#071c18" stroke="#93a2b1" />
            <circle cx="286" cy="440" r="10" fill="#071c18" stroke="#93a2b1" />
            <rect x="298" y="416" width="8" height="6" fill="#eedb97" />
          </g>
          <g>
            <rect
              x="60"
              y="452"
              width="92"
              height="28"
              rx="7"
              fill="#0c2b26"
              stroke="#dcc46e"
              strokeOpacity="0.3"
            />
            <path d="M76 452 L88 440 L132 440 L144 452 Z" fill="#0c2b26" />
            <circle cx="82" cy="482" r="8" fill="#071c18" stroke="#93a2b1" />
            <circle cx="132" cy="482" r="8" fill="#071c18" stroke="#93a2b1" />
            <rect x="50" y="462" width="7" height="5" fill="#eedb97" />
          </g>

          {/* Pedestrians */}
          <g fill="#071c18">
            <circle cx="392" cy="404" r="7" />
            <path d="M384 414 Q392 410 400 414 L402 444 L397 444 L396 426 L392 444 L386 444 L390 426 L386 444 L380 444 Z" />
            <circle cx="432" cy="412" r="6" />
            <path d="M425 420 Q432 417 439 420 L440 444 L436 444 L435 430 L432 444 L427 444 L430 430 L426 444 L422 444 Z" />
          </g>

          {/* Trees */}
          <path
            d="M64 424 C42 368 48 298 70 244 C94 300 96 370 82 424 Z"
            fill="#06140f"
          />
          <path
            d="M744 424 C724 376 730 318 748 274 C768 320 770 378 758 424 Z"
            fill="#06140f"
          />
          <path
            d="M772 424 C760 392 764 350 774 322 C786 352 788 394 780 424 Z"
            fill="#06140f"
            opacity="0.9"
          />
        </>
      )}

      {/* Vignette */}
      <rect width="800" height="500" fill="#061019" opacity="0.12" />
    </svg>
  );
}
