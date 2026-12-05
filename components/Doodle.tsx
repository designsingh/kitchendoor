import { doodles, DoodleName } from '@/lib/doodles';

/** Decorative hand-drawn doodle. Inline SVG, ink colour from `className` (text-*), always aria-hidden. */
export function Doodle({ name, className = '', size = 56 }: { name: DoodleName; className?: string; size?: number }) {
  const d = doodles[name];
  const [, , w, h] = d.vb.split(' ').map(Number);
  return (
    <svg
      className={`doodle ${className}`}
      viewBox={d.vb}
      width={size}
      height={Math.round((size * h) / w)}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: d.body }}
    />
  );
}
