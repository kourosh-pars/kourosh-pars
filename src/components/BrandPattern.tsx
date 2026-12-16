type PatternProps = {
  className?: string;
  uid: string;
  opacity?: number;
};

/**
 * Ornamental Neo-Art Deco tile inspired by the brand's geometric pattern.
 * Used as a brand signature — deliberately sparse (hero, map edge, footer).
 * Replace with the original brand pattern SVG when supplied.
 */
export function BrandPattern({ className, uid, opacity = 1 }: PatternProps) {
  const patternId = `kp-pattern-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 480 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      style={{ opacity }}
    >
      <defs>
        <pattern
          id={patternId}
          width="120"
          height="120"
          patternUnits="userSpaceOnUse"
        >
          <g stroke="currentColor" fill="none" strokeWidth="1">
            <path d="M60 8 L84 32 L112 24 L104 52 L112 60 L104 68 L112 96 L84 88 L60 112 L36 88 L8 96 L16 68 L8 60 L16 52 L8 24 L36 32 Z" />
            <rect
              x="43"
              y="43"
              width="34"
              height="34"
              transform="rotate(45 60 60)"
              opacity="0.7"
            />
            <circle cx="60" cy="60" r="8" opacity="0.9" />
            <circle cx="60" cy="60" r="17" opacity="0.35" />
            <path
              d="M0 0 L18 0 M0 0 L0 18 M120 0 L102 0 M120 0 L120 18 M0 120 L18 120 M0 120 L0 102 M120 120 L102 120 M120 120 L120 102"
              opacity="0.55"
            />
            <path
              d="M0 30 Q8 38 0 46 M120 30 Q112 38 120 46 M0 74 Q8 82 0 90 M120 74 Q112 82 120 90"
              opacity="0.4"
            />
          </g>
        </pattern>
      </defs>
      <rect width="480" height="480" fill={`url(#${patternId})`} />
    </svg>
  );
}
