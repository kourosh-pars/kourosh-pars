import type { ReactNode } from "react";
import { MAP_W, MAP_H, type Camera } from "@/lib/map";

export {
  MAP_W,
  MAP_H,
  MIN_SCALE,
  MAX_SCALE,
  clampCamera,
  focusOn,
  clientToMap,
  clampMapX,
  clampMapY,
} from "@/lib/map";
export type { Camera } from "@/lib/map";

type Props = {
  camera: Camera;
  children?: ReactNode;
};

export function MapScene({ camera, children }: Props) {
  return (
    <svg
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      preserveAspectRatio="xMidYMid meet"
      role="application"
      aria-label="نقشه شهری شیراز با نشانگر تابلوهای تبلیغاتی"
    >
      <defs>
        <linearGradient id="kp-map-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0a2622" />
          <stop offset="55%" stopColor="#071c1c" />
          <stop offset="100%" stopColor="#0b1c2e" />
        </linearGradient>
        <radialGradient id="kp-map-spot" cx="52%" cy="44%" r="60%">
          <stop offset="0%" stopColor="#1b3b52" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#071c1c" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="kp-map-grid"
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M50 0 H0 V50"
            fill="none"
            stroke="#f6f3ea"
            strokeOpacity="0.045"
          />
        </pattern>
        <filter
          id="kp-map-glow"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-bg)" />
      <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-spot)" />
      <rect width={MAP_W} height={MAP_H} fill="url(#kp-map-grid)" />

      <g
        className="map-camera"
        transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}
      >
        {/* Districts */}
        <g>
          <path
            d="M60 110 L310 60 L470 170 L430 340 L230 400 L80 310 Z"
            fill="#dcc46e"
            fillOpacity="0.035"
            stroke="#dcc46e"
            strokeOpacity="0.16"
          />
          <path
            d="M470 170 L760 90 L930 230 L860 420 L620 460 L430 340 Z"
            fill="#17304f"
            fillOpacity="0.28"
            stroke="#dcc46e"
            strokeOpacity="0.14"
          />
          <path
            d="M230 400 L430 340 L620 460 L760 610 L480 665 L250 620 Z"
            fill="#0c2b26"
            fillOpacity="0.55"
            stroke="#dcc46e"
            strokeOpacity="0.14"
          />
          <path
            d="M80 310 L230 400 L250 620 L90 590 L40 450 Z"
            fill="#dcc46e"
            fillOpacity="0.03"
            stroke="#dcc46e"
            strokeOpacity="0.12"
          />
          <path
            d="M860 420 L930 230 L990 320 L980 560 L760 610 L620 460 Z"
            fill="#17304f"
            fillOpacity="0.22"
            stroke="#dcc46e"
            strokeOpacity="0.12"
          />
        </g>

        {/* Dry river (Khoshk) */}
        <path
          d="M210 20 C 300 140, 390 230, 520 330 C 660 440, 800 520, 990 640"
          stroke="#0d3340"
          strokeWidth="30"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M210 20 C 300 140, 390 230, 520 330 C 660 440, 800 520, 990 640"
          stroke="#4e8a86"
          strokeWidth="1.2"
          strokeDasharray="10 12"
          fill="none"
          opacity="0.35"
        />

        {/* Secondary street mesh */}
        <g stroke="#f6f3ea" strokeOpacity="0.08" strokeWidth="1" fill="none">
          <path d="M150 200 L470 240 L760 200" />
          <path d="M120 430 L360 470 L640 500 L880 470" />
          <path d="M300 90 L340 360 L360 620" />
          <path d="M600 90 L560 350 L540 660" />
          <path d="M760 120 L800 380 L860 580" />
          <path d="M120 560 L420 590 L700 570" />
        </g>

        {/* Main boulevards */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M40 250 C 200 270, 330 328, 438 338 C 560 348, 680 300, 840 300"
            stroke="#dcc46e"
            strokeOpacity="0.5"
            strokeWidth="5"
          />
          <path
            d="M100 520 C 290 484, 430 452, 512 430 C 640 402, 780 418, 1000 396"
            stroke="#dcc46e"
            strokeOpacity="0.45"
            strokeWidth="4.5"
          />
          <path
            d="M400 30 C 470 140, 560 218, 658 252 C 720 276, 760 330, 704 366"
            stroke="#dcc46e"
            strokeOpacity="0.42"
            strokeWidth="4"
          />
          <path
            d="M300 70 C 330 200, 362 320, 396 410 C 420 474, 470 548, 482 670"
            stroke="#dcc46e"
            strokeOpacity="0.4"
            strokeWidth="4"
          />
          <path
            d="M90 350 C 200 308, 280 274, 344 250 C 420 224, 470 198, 530 176"
            stroke="#dcc46e"
            strokeOpacity="0.35"
            strokeWidth="3.5"
          />
          <path
            d="M704 366 C 760 432, 842 486, 990 526"
            stroke="#dcc46e"
            strokeOpacity="0.35"
            strokeWidth="3.5"
          />
          <path
            d="M1000 120 C 920 158, 860 190, 792 208 C 700 230, 620 208, 560 150"
            stroke="#dcc46e"
            strokeOpacity="0.4"
            strokeWidth="4.5"
          />
          <path
            d="M180 130 C 330 170, 470 250, 600 360 C 710 452, 820 470, 950 440"
            stroke="#5fa39a"
            strokeOpacity="0.3"
            strokeWidth="2.5"
            strokeDasharray="2 8"
          />
        </g>

        {/* Road labels */}
        <g>
          <text className="map-road-label" x="260" y="292">
            بلوار چمران
          </text>
          <text className="map-road-label" x="560" y="414">
            بلوار کریم‌خان زند
          </text>
          <text className="map-road-label" x="530" y="232">
            بلوار دستغیب
          </text>
          <text className="map-road-label" x="304" y="472">
            قصردشت
          </text>
          <text className="map-road-label" x="150" y="332">
            بلوار ارم
          </text>
          <text className="map-road-label" x="782" y="462">
            بلوار پاسداران
          </text>
          <text className="map-road-label" x="812" y="176">
            بزرگراه شیراز–اصفهان
          </text>
          <text className="map-road-label" x="596" y="288">
            بلوار مدرس
          </text>
          <text className="map-road-label" x="404" y="130" opacity="0.75">
            رودخانه خشک
          </text>
        </g>

        {/* Landmarks */}
        <g>
          {[
            { x: 678, y: 118, label: "دروازه قرآن", anchor: "north" },
            { x: 612, y: 236, label: "حافظیه", anchor: "east" },
            { x: 300, y: 232, label: "باغ ارم", anchor: "east" },
            { x: 376, y: 448, label: "باغ جنت", anchor: "west" },
            { x: 556, y: 468, label: "بازار وکیل", anchor: "south" },
            { x: 470, y: 488, label: "شاهچراغ", anchor: "south" },
          ].map((landmark) => {
            const anchor =
              landmark.anchor === "north"
                ? { dx: 0, dy: -14, textAnchor: "middle" as const }
                : landmark.anchor === "east"
                  ? { dx: 10, dy: 4, textAnchor: "start" as const }
                  : landmark.anchor === "west"
                    ? { dx: -10, dy: 4, textAnchor: "end" as const }
                    : { dx: 0, dy: 20, textAnchor: "middle" as const };
            return (
              <g key={landmark.label}>
                <rect
                  x={landmark.x - 3.5}
                  y={landmark.y - 3.5}
                  width="7"
                  height="7"
                  transform={`rotate(45 ${landmark.x} ${landmark.y})`}
                  fill="#dcc46e"
                  opacity="0.65"
                />
                <text
                  className="map-label map-label--landmark"
                  x={landmark.x + anchor.dx}
                  y={landmark.y + anchor.dy}
                  textAnchor={anchor.textAnchor}
                >
                  {landmark.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* District labels */}
        <g>
          <text className="map-label" x="150" y="166" opacity="0.5">
            منطقه ۱
          </text>
          <text className="map-label" x="760" y="150" opacity="0.5">
            منطقه ۳
          </text>
          <text className="map-label" x="700" y="560" opacity="0.5">
            منطقه ۴
          </text>
          <text className="map-label" x="120" y="556" opacity="0.5">
            منطقه ۲
          </text>
        </g>

        {/* Compass */}
        <g transform="translate(56 60)" opacity="0.75">
          <circle r="24" stroke="#dcc46e" strokeOpacity="0.35" />
          <circle r="18" stroke="#dcc46e" strokeOpacity="0.2" />
          <path d="M0 -16 L5 0 L0 16 L-5 0 Z" fill="#dcc46e" opacity="0.85" />
          <path d="M0 -16 L0 0 L-5 0 Z" fill="#17304f" />
          <text
            x="0"
            y="-28"
            textAnchor="middle"
            fill="#dcc46e"
            fontSize="9"
            style={{ fontFamily: "var(--font-fa)" }}
          >
            شمال
          </text>
        </g>

        {/* Markers layer (provided by the consumer) */}
        {children}
      </g>
    </svg>
  );
}
