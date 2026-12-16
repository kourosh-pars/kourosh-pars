import { BrandEmblemSvg as BrandEmblem } from "@/components/BrandEmblem";

type ArtProps = {
  uid?: string;
  className?: string;
  fit?: "slice" | "meet";
};

/* -------------------------------------------------------------------------- */
/*  01 — Outdoor advertising                                                  */
/* -------------------------------------------------------------------------- */

export function BillboardServiceArt({ uid = "svc-bb", className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری بیلبورد تبلیغاتی بزرگ در شهر"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="55%" stopColor="#123a43" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eedb97" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f3ea" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f6f3ea" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="800" height="600" fill={`url(#${uid}-sky)`} />
      <circle cx="650" cy="170" r="170" fill={`url(#${uid}-glow)`} />
      <circle cx="650" cy="170" r="82" fill="#dcc46e" opacity="0.9" />
      <circle cx="650" cy="170" r="104" stroke="#dcc46e" strokeOpacity="0.35" />
      <circle cx="650" cy="170" r="128" stroke="#dcc46e" strokeOpacity="0.16" />

      {/* Mountains + skyline */}
      <path
        d="M0 472 L96 408 L188 446 L288 382 L382 436 L474 396 L570 442 L668 386 L752 428 L800 404 L800 600 L0 600 Z"
        fill="#0a1f2d"
      />
      <g fill="#081827">
        <rect x="20" y="470" width="56" height="130" />
        <rect x="84" y="498" width="44" height="102" />
        <rect x="136" y="452" width="52" height="148" />
        <rect x="196" y="492" width="70" height="108" />
        <rect x="614" y="480" width="54" height="120" />
        <rect x="676" y="446" width="48" height="154" />
        <rect x="730" y="490" width="60" height="110" />
      </g>
      <g fill="#dcc46e" opacity="0.5">
        <rect x="32" y="486" width="7" height="10" />
        <rect x="54" y="506" width="7" height="10" />
        <rect x="148" y="470" width="7" height="10" />
        <rect x="168" y="494" width="7" height="10" />
        <rect x="692" y="466" width="7" height="10" />
        <rect x="706" y="492" width="7" height="10" />
        <rect x="752" y="510" width="7" height="10" />
      </g>

      {/* Beams */}
      <polygon
        points="196,70 250,70 206,470 140,470"
        fill={`url(#${uid}-beam)`}
      />
      <polygon
        points="610,70 664,70 690,470 620,470"
        fill={`url(#${uid}-beam)`}
        opacity="0.8"
      />

      {/* Side billboard */}
      <g opacity="0.9">
        <rect
          x="82"
          y="330"
          width="138"
          height="82"
          fill="#0b1c2e"
          stroke="#dcc46e"
          strokeOpacity="0.4"
        />
        <rect x="92" y="340" width="118" height="62" fill="#123a33" />
        <path
          d="M104 412 L104 480 M196 412 L196 480"
          stroke="#8796a5"
          strokeWidth="4"
        />
        <path
          d="M120 362 H182 M120 378 H164"
          stroke="#dcc46e"
          strokeWidth="2"
          opacity="0.7"
        />
      </g>

      {/* Main billboard */}
      <g>
        <rect
          x="184"
          y="118"
          width="452"
          height="296"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect
          x="194"
          y="128"
          width="432"
          height="276"
          fill={`url(#${uid}-screen)`}
        />
        <rect
          x="206"
          y="140"
          width="408"
          height="252"
          stroke="#dcc46e"
          strokeOpacity="0.4"
        />

        <g transform="translate(330 158) scale(0.56)">
          <BrandEmblem className="" title="نشان کوروش پارس" />
        </g>
        <text
          x="410"
          y="282"
          textAnchor="middle"
          fill="#f6f3ea"
          fontSize="44"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 800 }}
        >
          برند شما، در قلب شهر
        </text>
        <path d="M300 304 H520" stroke="#dcc46e" />
        <text
          x="410"
          y="334"
          textAnchor="middle"
          fill="#dcc46e"
          fontSize="17"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 500 }}
        >
          کوروش پارس · تبلیغات محیطی شیراز
        </text>

        {/* Catwalk + structure */}
        <rect x="176" y="410" width="468" height="8" fill="#b49b48" />
        <path
          d="M200 410 L200 394 M620 410 L620 394 M410 410 L410 394"
          stroke="#dcc46e"
          strokeOpacity="0.6"
        />
        <path
          d="M268 418 L268 560 M552 418 L552 560"
          stroke="#93a2b1"
          strokeWidth="9"
        />
        <path
          d="M268 470 L552 470 M268 520 L552 520"
          stroke="#7e8d9c"
          strokeWidth="4"
          opacity="0.7"
        />
        <path
          d="M268 450 L330 418 M552 450 L490 418"
          stroke="#93a2b1"
          strokeWidth="3"
          opacity="0.7"
        />
        <path d="M230 560 H590" stroke="#dcc46e" strokeOpacity="0.5" />
      </g>

      {/* Street foreground */}
      <rect y="548" width="800" height="52" fill="#06130f" />
      <path d="M0 552 H800" stroke="#dcc46e" strokeOpacity="0.4" />
      <path
        d="M36 574 C210 562 460 572 760 560"
        stroke="#eedb97"
        strokeWidth="2"
        opacity="0.5"
      />

      {/* Cypress */}
      <path
        d="M748 600 C724 540 730 470 752 414 C776 472 778 544 762 600 Z"
        fill="#06140f"
      />
      <path
        d="M44 600 C24 550 28 492 46 446 C66 494 68 554 56 600 Z"
        fill="#06140f"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  02 — Social media management                                              */
/* -------------------------------------------------------------------------- */

const SOCIAL_TILES = [
  { bg: "#17304f", kind: "emblem" },
  { bg: "#dcc46e", kind: "lines" },
  { bg: "#0c2b26", kind: "arc" },
  { bg: "#e9e1cc", kind: "linesDark" },
  { bg: "#123a33", kind: "emblemGold" },
  { bg: "#17304f", kind: "arc" },
  { bg: "#dcc46e", kind: "quote" },
  { bg: "#0c2b26", kind: "lines" },
  { bg: "#f6f3ea", kind: "grid" },
];

export function SocialServiceArt({
  uid = "svc-social",
  className,
  fit = "slice",
}: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 800 600"
      preserveAspectRatio={fit === "meet" ? "xMidYMid meet" : "xMidYMid slice"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری مدیریت شبکه‌های اجتماعی با گوشی هوشمند و قالب‌های محتوایی"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="55%" stopColor="#123a33" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <radialGradient id={`${uid}-spot`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-glow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect
        x="-300"
        y="-300"
        width="1400"
        height="1200"
        fill={`url(#${uid}-bg)`}
      />
      <circle cx="400" cy="300" r="280" fill={`url(#${uid}-spot)`} />

      {/* Deco rings */}
      <g stroke="#dcc46e" strokeOpacity="0.22">
        <circle cx="400" cy="300" r="235" />
        <circle cx="400" cy="300" r="255" />
        <path d="M400 30 L400 90 M400 510 L400 570 M130 300 L190 300 M610 300 L670 300" />
        <path d="M60 60 L104 104 M740 60 L696 104 M60 540 L104 496 M740 540 L696 496" />
      </g>

      {/* Phone */}
      <g>
        <rect
          x="303"
          y="34"
          width="194"
          height="532"
          rx="26"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect x="313" y="46" width="174" height="508" rx="18" fill="#f8f7f2" />
        <rect x="368" y="54" width="64" height="12" rx="6" fill="#09182a" />

        {/* Profile header */}
        <circle cx="344" cy="98" r="16" fill="#17304f" />
        <circle cx="344" cy="98" r="16" stroke="#dcc46e" strokeWidth="2" />
        <g transform="translate(334 88) scale(0.167)">
          <BrandEmblem title="نشان کوروش پارس" />
        </g>
        <rect x="370" y="86" width="66" height="7" rx="3" fill="#17304f" />
        <rect x="370" y="100" width="42" height="5" rx="2" fill="#8b97a5" />
        <rect
          x="450"
          y="84"
          width="26"
          height="22"
          rx="3"
          fill="none"
          stroke="#b49b48"
        />

        {/* Grid */}
        {SOCIAL_TILES.map((tile, index) => {
          const col = index % 3;
          const row = Math.floor(index / 3);
          const x = 322 + col * 54;
          const y = 130 + row * 60;
          return (
            <g key={index}>
              <rect x={x} y={y} width="50" height="56" fill={tile.bg} />
              {(tile.kind === "emblem" || tile.kind === "emblemGold") && (
                <g
                  transform={`translate(${x + 13} ${y + 16}) scale(0.2)`}
                  style={{
                    color: tile.kind === "emblem" ? "#f6f3ea" : "#dcc46e",
                  }}
                >
                  <BrandEmblem title="" />
                </g>
              )}
              {tile.kind === "lines" && (
                <g stroke="#f6f3ea" strokeOpacity="0.75">
                  <path d={`M${x + 10} ${y + 18} H${x + 40}`} />
                  <path d={`M${x + 10} ${y + 28} H${x + 32}`} />
                  <path d={`M${x + 10} ${y + 38} H${x + 36}`} />
                </g>
              )}
              {tile.kind === "linesDark" && (
                <g stroke="#17304f" strokeOpacity="0.75">
                  <path d={`M${x + 10} ${y + 18} H${x + 40}`} />
                  <path d={`M${x + 10} ${y + 28} H${x + 32}`} />
                  <path d={`M${x + 10} ${y + 38} H${x + 36}`} />
                </g>
              )}
              {tile.kind === "arc" && (
                <path
                  d={`M${x + 8} ${y + 44} Q${x + 25} ${y + 8} ${x + 42} ${y + 44}`}
                  stroke="#dcc46e"
                  strokeWidth="1.6"
                />
              )}
              {tile.kind === "quote" && (
                <g fill="#17304f">
                  <circle cx={x + 16} cy={y + 20} r="3" />
                  <circle cx={x + 25} cy={y + 20} r="3" />
                  <path
                    d={`M${x + 12} ${y + 38} H${x + 38}`}
                    stroke="#17304f"
                  />
                </g>
              )}
              {tile.kind === "grid" && (
                <g stroke="#17304f" strokeOpacity="0.5">
                  <path
                    d={`M${x + 8} ${y + 16} H${x + 42} M${x + 8} ${y + 30} H${x + 42} M${x + 8} ${y + 44} H${x + 42}`}
                  />
                  <path
                    d={`M${x + 20} ${y + 8} V${y + 50} M${x + 34} ${y + 8} V${y + 50}`}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Bottom nav */}
        <path d="M313 488 H487" stroke="#d9d5c8" />
        <g fill="#17304f">
          <circle cx="348" cy="510" r="5" />
          <circle cx="386" cy="510" r="5" opacity="0.45" />
          <circle cx="424" cy="510" r="5" opacity="0.45" />
          <circle cx="460" cy="510" r="5" opacity="0.45" />
        </g>
      </g>

      {/* Floating like card */}
      <g>
        <rect
          x="72"
          y="142"
          width="180"
          height="78"
          fill="#0b1c2e"
          stroke="#dcc46e"
          strokeOpacity="0.55"
        />
        <rect x="72" y="142" width="4" height="78" fill="#dcc46e" />
        <path
          d="M104 190 C96 180 88 174 88 165 C88 158 96 154 104 162 C112 154 120 158 120 165 C120 174 112 180 104 190 Z"
          fill="#dcc46e"
        />
        <text
          x="236"
          y="174"
          textAnchor="end"
          fill="#f6f3ea"
          fontSize="14"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 600 }}
        >
          تعامل مخاطب
        </text>
        <text
          x="236"
          y="200"
          textAnchor="end"
          fill="#dcc46e"
          fontSize="20"
          style={{ fontFamily: "var(--font-latin)" }}
        >
          +۲۴٪
        </text>
      </g>

      {/* Floating analytics card */}
      <g>
        <rect
          x="568"
          y="330"
          width="178"
          height="128"
          fill="#0b1c2e"
          stroke="#dcc46e"
          strokeOpacity="0.55"
        />
        <rect x="568" y="330" width="178" height="4" fill="#dcc46e" />
        <text
          x="728"
          y="360"
          textAnchor="end"
          fill="#f6f3ea"
          fontSize="13"
          style={{ fontFamily: "var(--font-fa)", fontWeight: 600 }}
        >
          رشد دنبال‌کنندگان
        </text>
        <path
          d="M588 426 L614 406 L638 414 L664 386 L690 396 L724 368"
          stroke="#dcc46e"
          strokeWidth="2.4"
        />
        <circle cx="724" cy="368" r="4" fill="#eedb97" />
        <g stroke="#f6f3ea" strokeOpacity="0.12">
          <path d="M588 440 H726 M588 412 H726 M588 384 H726" />
        </g>
      </g>

      {/* Floating story bubbles */}
      <g>
        <circle
          cx="152"
          cy="388"
          r="34"
          fill="#17304f"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <g transform="translate(129 365) scale(0.385)">
          <BrandEmblem title="" />
        </g>
        <circle cx="152" cy="346" r="10" fill="#dcc46e" />
        <path
          d="M148 346 L151 349 L157 343"
          stroke="#17304f"
          strokeWidth="2.4"
          fill="none"
        />
      </g>

      {/* Floating caption chip */}
      <g>
        <rect
          x="104"
          y="486"
          width="170"
          height="56"
          fill="#123a33"
          stroke="#dcc46e"
          strokeOpacity="0.45"
        />
        <circle cx="130" cy="514" r="7" fill="#dcc46e" />
        <rect
          x="148"
          y="502"
          width="100"
          height="7"
          rx="3"
          fill="#f6f3ea"
          opacity="0.7"
        />
        <rect
          x="148"
          y="518"
          width="66"
          height="6"
          rx="3"
          fill="#dcc46e"
          opacity="0.75"
        />
      </g>

      <rect
        x="0"
        y="0"
        width="800"
        height="600"
        fill={`url(#${uid}-glow)`}
        opacity="0.25"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  03 — Website design & development                                         */
/* -------------------------------------------------------------------------- */

export function WebServiceArt({
  uid = "svc-web",
  className,
  fit = "slice",
}: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 800 600"
      preserveAspectRatio={fit === "meet" ? "xMidYMid meet" : "xMidYMid slice"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="تصویر هنری طراحی و توسعه وب‌سایت با نمایشگر، تبلت و موبایل"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0c2b26" />
          <stop offset="55%" stopColor="#17304f" />
          <stop offset="100%" stopColor="#0a1829" />
        </linearGradient>
        <linearGradient id={`${uid}-hero`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#17304f" />
          <stop offset="100%" stopColor="#0c2b26" />
        </linearGradient>
        <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffefa" />
          <stop offset="100%" stopColor="#efece1" />
        </linearGradient>
        <radialGradient id={`${uid}-spot`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dcc46e" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#dcc46e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect
        x="-300"
        y="-300"
        width="1400"
        height="1200"
        fill={`url(#${uid}-bg)`}
      />
      <circle cx="420" cy="300" r="290" fill={`url(#${uid}-spot)`} />

      {/* Grid lines */}
      <g stroke="#dcc46e" strokeOpacity="0.12">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`v${i}`} d={`M${80 + i * 80} 0 V600`} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${60 + i * 80} H800`} />
        ))}
      </g>

      {/* Browser window */}
      <g>
        <rect
          x="104"
          y="112"
          width="544"
          height="388"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect x="104" y="112" width="544" height="38" fill="#0d2036" />
        <circle cx="130" cy="131" r="4.5" fill="#dcc46e" />
        <circle cx="146" cy="131" r="4.5" fill="#f6f3ea" opacity="0.35" />
        <circle cx="162" cy="131" r="4.5" fill="#f6f3ea" opacity="0.2" />
        <rect x="280" y="122" width="226" height="18" rx="9" fill="#17304f" />
        <text
          x="393"
          y="135"
          textAnchor="middle"
          fill="#dcc46e"
          fontSize="9.5"
          style={{ fontFamily: "var(--font-latin)", letterSpacing: "2px" }}
        >
          KOUROUSHPARS.IR
        </text>

        {/* Web page */}
        <rect
          x="116"
          y="160"
          width="520"
          height="328"
          fill={`url(#${uid}-screen)`}
        />
        {/* Nav */}
        <rect x="136" y="176" width="44" height="8" fill="#17304f" />
        <g fill="#17304f" opacity="0.45">
          <rect x="380" y="177" width="28" height="6" />
          <rect x="420" y="177" width="28" height="6" />
          <rect x="460" y="177" width="28" height="6" />
        </g>
        <rect x="500" y="171" width="48" height="18" fill="#dcc46e" />

        {/* Hero */}
        <rect
          x="136"
          y="202"
          width="300"
          height="170"
          fill={`url(#${uid}-hero)`}
        />
        <rect x="156" y="224" width="120" height="9" fill="#dcc46e" />
        <rect x="156" y="244" width="222" height="15" fill="#f6f3ea" />
        <rect
          x="156"
          y="268"
          width="178"
          height="15"
          fill="#f6f3ea"
          opacity="0.85"
        />
        <rect
          x="156"
          y="296"
          width="182"
          height="6"
          fill="#f6f3ea"
          opacity="0.4"
        />
        <rect
          x="156"
          y="310"
          width="148"
          height="6"
          fill="#f6f3ea"
          opacity="0.3"
        />
        <rect x="156" y="332" width="88" height="24" fill="#dcc46e" />
        <g transform="translate(344 232) scale(0.62)">
          <BrandEmblem title="" />
        </g>

        {/* Card row */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={136 + i * 172}
              y="390"
              width="154"
              height="74"
              fill="#f8f7f2"
              stroke="#d9d2c0"
            />
            <rect
              x={150 + i * 172}
              y="404"
              width="26"
              height="26"
              fill={i === 1 ? "#0c2b26" : "#17304f"}
            />
            <rect
              x={186 + i * 172}
              y="408"
              width="76"
              height="7"
              fill="#17304f"
            />
            <rect
              x={186 + i * 172}
              y="422"
              width="54"
              height="5"
              fill="#8b97a5"
            />
            <rect
              x={150 + i * 172}
              y="444"
              width="100"
              height="4"
              fill="#b9c0c8"
            />
          </g>
        ))}

        {/* Right mini panel */}
        <rect x="452" y="202" width="164" height="170" fill="#0c2b26" />
        <rect x="468" y="222" width="82" height="8" fill="#dcc46e" />
        <rect
          x="468"
          y="240"
          width="130"
          height="5"
          fill="#f6f3ea"
          opacity="0.45"
        />
        <rect
          x="468"
          y="254"
          width="110"
          height="5"
          fill="#f6f3ea"
          opacity="0.35"
        />
        <rect x="468" y="284" width="130" height="70" fill="#17304f" />
        <path
          d="M480 338 L510 308 L532 322 L556 292 L586 312"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <circle cx="586" cy="312" r="4" fill="#eedb97" />
      </g>

      {/* Overlapping mobile phone */}
      <g>
        <rect
          x="572"
          y="262"
          width="136"
          height="272"
          rx="20"
          fill="#09182a"
          stroke="#dcc46e"
          strokeWidth="2"
        />
        <rect
          x="581"
          y="274"
          width="118"
          height="248"
          rx="12"
          fill={`url(#${uid}-screen)`}
        />
        <rect x="620" y="280" width="40" height="8" rx="4" fill="#09182a" />
        <rect x="592" y="300" width="36" height="7" fill="#17304f" />
        <g fill="#17304f" opacity="0.5">
          <rect x="664" y="301" width="24" height="5" />
        </g>
        <rect
          x="592"
          y="318"
          width="96"
          height="92"
          fill={`url(#${uid}-hero)`}
        />
        <g transform="translate(620 334) scale(0.34)">
          <BrandEmblem title="" />
        </g>
        <rect
          x="602"
          y="378"
          width="60"
          height="5"
          fill="#f6f3ea"
          opacity="0.8"
        />
        <rect x="602" y="390" width="44" height="5" fill="#dcc46e" />
        <rect x="592" y="422" width="44" height="42" fill="#17304f" />
        <rect x="644" y="422" width="44" height="42" fill="#0c2b26" />
        <rect x="592" y="474" width="96" height="30" fill="#dcc46e" />
        <rect x="610" y="485" width="60" height="6" fill="#17304f" />
      </g>

      {/* Cursor */}
      <g transform="translate(556 430)">
        <path
          d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 20 L24 20 Z"
          fill="#eedb97"
          stroke="#17304f"
          strokeWidth="1.4"
        />
      </g>

      {/* Floating code chip */}
      <g>
        <rect
          x="88"
          y="474"
          width="152"
          height="54"
          fill="#0b1c2e"
          stroke="#dcc46e"
          strokeOpacity="0.5"
        />
        <rect x="88" y="474" width="4" height="54" fill="#dcc46e" />
        <text
          x="110"
          y="496"
          textAnchor="start"
          fill="#dcc46e"
          fontSize="9"
          style={{
            fontFamily: "var(--font-latin)",
            letterSpacing: "1.4px",
            direction: "ltr",
          }}
        >
          NEXT.JS · SUPABASE
        </text>
        <rect
          x="110"
          y="508"
          width="96"
          height="5"
          fill="#f6f3ea"
          opacity="0.35"
        />
      </g>
    </svg>
  );
}
