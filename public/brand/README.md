# Kourosh Pars brand assets

## Supplied logo

- `logo-blue.png` — official navy lion mark (1080×1080 PNG, transparent
  background, content bounds 602×969). It is used directly by
  `src/components/BrandEmblem.tsx`:
  - `BrandEmblem` — HTML `<img>` for the header, footer and hero card.
    Light surfaces use the navy logo exactly as supplied; `tone="light"`
    renders the same silhouette in white on dark surfaces (CSS filter, no
    redraw or distortion).
  - `BrandEmblemSvg` — SVG-native version used inside the artwork scenes
    (billboards, service illustrations, portfolio and gallery art). It crops
    only transparent side padding via `preserveAspectRatio="slice"`.
- `BrandPattern` in `src/components/BrandPattern.tsx` is still an original
  Neo-Art Deco tile placeholder inspired by the described brand pattern.
  Replace its geometry with the official pattern artwork when available.

Keep the logo's original proportions. When an official white logo variant is
supplied, add it as `logo-white.png` and point the `tone="light"` branch of
`BrandEmblem` / `BrandEmblemSvg` at it instead of the CSS filter.

The logo appears in the header, footer, hero card and seal, and within the
billboard artwork. The pattern is used sparingly in the hero, map edge, story
section and footer.
