import { TILE_COLORS, type TileColor } from './IconTile';
import { GLYPH_TINT } from '@/lib/categoryTheme';

// A calculator's math/unit symbol on a tinted square — the glyph equivalent of IconTile, used
// wherever a calculator is listed (menus, the categories dropdown, the phone sheet). Decorative
// only, so aria-hidden; the title text next to it is what screen readers get.
// Light/dark pairs are CSS variables set inline, read by *both* a plain and a `dark:` arbitrary-
// value class — never by `style.backgroundColor`/`color` directly, which an inline style would
// always win over the `dark:` class's rule, leaving dark mode unable to override it. Four
// distinctly-named variables (not two, overridden per mode) sidestep that fight entirely, so the
// color swap happens in CSS with no theme JS and no flash on first paint.

const FONT_SCALE: Record<number, number> = {
  1: 0.46,
  2: 0.4,
  3: 0.32,
  4: 0.27
};

type Props = {
  glyph: string;
  color: TileColor;
  size?: number;
  variant?: 'tint' | 'solid';
};

export default function GlyphBadge({ glyph, color, size = 40, variant = 'tint' }: Props) {
  const { tint, ink, darkTint, darkInk } = GLYPH_TINT[color];
  const [solidFrom, solidTo] = TILE_COLORS[color];
  const solid = variant === 'solid';
  const length = Math.min(4, Math.max(1, [...glyph].length));
  const fontSize = Math.round(size * (FONT_SCALE[length] ?? FONT_SCALE[4]));

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-[11px] leading-none [background-color:var(--badge-tint)] [color:var(--badge-ink)] dark:[background-color:var(--badge-dark-tint)] dark:[color:var(--badge-dark-ink)]${solid ? ' shadow-sm' : ''}`}
      style={{
        width: size,
        height: size,
        fontFamily: 'ui-serif, Georgia, serif',
        fontStyle: 'italic',
        fontWeight: 700,
        fontSize,
        backgroundImage: solid ? `linear-gradient(180deg, ${solidFrom}, ${solidTo})` : undefined,
        '--badge-tint': solid ? 'transparent' : tint,
        '--badge-ink': solid ? '#FFFFFF' : ink,
        '--badge-dark-tint': solid ? 'transparent' : darkTint,
        '--badge-dark-ink': solid ? '#FFFFFF' : darkInk
      } as React.CSSProperties}
    >
      {glyph}
    </span>
  );
}
