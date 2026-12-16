type Tone = "navy" | "light";

type EmblemProps = {
  className?: string;
  title?: string;
  tone?: Tone;
};

const LOGO_SRC = "/brand/logo-blue.png";

/**
 * Official Kourosh Pars lion logo (public/brand/logo-blue.png).
 * Used in navy on light surfaces; pass tone="light" on dark surfaces to
 * render the same mark in white without altering its shape or proportions.
 */
export function BrandEmblem({
  className,
  title = "نشان کوروش پارس",
  tone = "navy",
}: EmblemProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={LOGO_SRC}
      alt={title}
      className={`brand-logo brand-logo--${tone} ${className ?? ""}`.trim()}
      width={1080}
      height={1080}
      draggable={false}
      decoding="async"
    />
  );
}

type EmblemSvgProps = {
  className?: string;
  title?: string;
  tone?: Tone;
};

/**
 * SVG-native version of the logo for embedding inside artwork scenes.
 * It fills a 120×120 coordinate box and crops only the transparent side
 * padding (preserveAspectRatio="slice"); the mark itself is never distorted.
 */
export function BrandEmblemSvg({
  className,
  title = "نشان کوروش پارس",
  tone = "light",
}: EmblemSvgProps) {
  return (
    <svg
      className={className}
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={
        tone === "light" ? { filter: "brightness(0) invert(1)" } : undefined
      }
      {...(title
        ? { role: "img", "aria-label": title }
        : { "aria-hidden": true })}
    >
      <image
        href={LOGO_SRC}
        x="22.7"
        y="0"
        width="74.6"
        height="120"
        preserveAspectRatio="xMidYMid slice"
      />
    </svg>
  );
}

type SealProps = {
  className?: string;
  uid?: string;
};

/** Circular editorial seal used on the hero artwork. */
export function BrandSeal({ className, uid = "seal" }: SealProps) {
  const pathId = `seal-path-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <path
          id={pathId}
          d="M60 60 m -47 0 a 47 47 0 1 1 94 0 a 47 47 0 1 1 -94 0"
        />
      </defs>
      <circle
        cx="60"
        cy="60"
        r="57"
        stroke="currentColor"
        strokeOpacity="0.35"
      />
      <circle
        cx="60"
        cy="60"
        r="44"
        stroke="currentColor"
        strokeOpacity="0.22"
      />
      <text
        fontSize="7.2"
        letterSpacing="2.1"
        fill="currentColor"
        style={{ fontFamily: "var(--font-latin)" }}
      >
        <textPath href={`#${pathId}`} startOffset="0%">
          KOUROSH PARS · SHIRAZ · ADVERTISING ·
        </textPath>
      </text>
      <g transform="translate(35 35) scale(0.417)">
        <BrandEmblemSvg className="" title="نشان کوروش پارس" tone="navy" />
      </g>
    </svg>
  );
}
