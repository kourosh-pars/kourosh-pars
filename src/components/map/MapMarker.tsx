import type { CSSProperties, PointerEventHandler } from "react";
import { STATUS_LABEL } from "@/lib/map";
import type { Billboard } from "@/lib/types";

type Props = {
  billboard: Billboard;
  label: string;
  active?: boolean;
  dragging?: boolean;
  draggable?: boolean;
  style?: CSSProperties;
  onSelect?: () => void;
  onPointerDown?: PointerEventHandler<SVGGElement>;
  onPointerMove?: PointerEventHandler<SVGGElement>;
  onPointerUp?: PointerEventHandler<SVGGElement>;
  onPointerCancel?: PointerEventHandler<SVGGElement>;
};

/**
 * Shared SVG map marker used by the public map and the admin editor.
 * Position comes from `billboard.mapX/mapY` unless overridden via transform
 * by the caller — the group is translated to the billboard position.
 */
export function MapMarker({
  billboard,
  label,
  active = false,
  dragging = false,
  draggable = false,
  style,
  onSelect,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: Props) {
  const fill =
    billboard.status === "available"
      ? "#dcc46e"
      : billboard.status === "reserved"
        ? "#0b1c2e"
        : "#9fb3ab";
  const stroke = billboard.status === "reserved" ? "#dcc46e" : "#0b1c2e";
  const textFill = billboard.status === "available" ? "#0a1829" : "#f6f3ea";

  return (
    <g
      className={`map-marker ${active ? "is-active" : ""} ${
        dragging ? "is-dragging" : ""
      } ${draggable ? "is-draggable" : ""}`}
      transform={`translate(${billboard.mapX} ${billboard.mapY})`}
      style={style}
      role="button"
      tabIndex={0}
      aria-label={`${billboard.code} — ${billboard.title} — ${
        STATUS_LABEL[billboard.status]
      }`}
      aria-pressed={active}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClick={(event) => {
        event.stopPropagation();
        if (!dragging) onSelect?.();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect?.();
        }
      }}
    >
      <circle r="30" fill="transparent" />
      <circle
        className="map-marker__halo"
        r="24"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      {billboard.status === "available" && (
        <circle className="map-marker__pulse" r="13" fill="#dcc46e" opacity="0.5" />
      )}
      <g className="map-marker__shape">
        <path
          d="M0 17 L-11 4 A12.5 12.5 0 1 1 11 4 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
        />
        <text className="map-marker__num" y="-1.5" style={{ fill: textFill }}>
          {label}
        </text>
      </g>
    </g>
  );
}
