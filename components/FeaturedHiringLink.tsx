import Link from 'next/link';

export function FeaturedHiringLink({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm ${className}`.trim()}>
      <Link href="/employers/" className="tap inline-flex items-center font-bold">
        Hiring? Get Featured for $49
      </Link>
    </p>
  );
}
