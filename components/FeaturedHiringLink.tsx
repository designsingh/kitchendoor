import Link from 'next/link';

export function FeaturedHiringLink({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-ink-muted ${className}`.trim()}>
      <Link href="/employers/" className="font-semibold text-door hover:text-door-hover">
        Hiring? Get Featured for $49
      </Link>
    </p>
  );
}
