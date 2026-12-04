import Link from 'next/link';
import { jobsListHref } from '@/lib/pagination';

type JobPaginationProps = {
  /** Route that owns this list: home `/` or jobs index `/jobs/`. */
  basePath: '/' | '/jobs/';
  page: number;
  totalPages: number;
  /** When true, use button handlers instead of Links (filtered client state). */
  onPageChange?: (page: number) => void;
};

export function JobPagination({
  basePath,
  page,
  totalPages,
  onPageChange,
}: JobPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = visiblePages(page, totalPages);

  function renderControl(
    target: number,
    label: string,
    opts: { disabled?: boolean; current?: boolean } = {}
  ) {
    const className = [
      'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors',
      opts.current
        ? 'border-door bg-door text-white'
        : 'border-line bg-surface text-ink hover:border-door/40 hover:text-door',
      opts.disabled ? 'pointer-events-none opacity-40' : '',
    ]
      .filter(Boolean)
      .join(' ');

    if (opts.disabled) {
      return (
        <span className={className} aria-disabled="true">
          {label}
        </span>
      );
    }

    if (onPageChange) {
      return (
        <button
          type="button"
          className={className}
          aria-current={opts.current ? 'page' : undefined}
          onClick={() => onPageChange(target)}
        >
          {label}
        </button>
      );
    }

    return (
      <Link
        href={jobsListHref(basePath, target)}
        className={className}
        aria-current={opts.current ? 'page' : undefined}
        scroll={basePath === '/jobs/'}
      >
        {label}
      </Link>
    );
  }

  return (
    <nav
      className="flex flex-col items-stretch gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Job list pages"
    >
      <p className="text-center text-sm text-ink-muted sm:text-left">
        Page {page} of {totalPages}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {renderControl(page - 1, 'Prev', { disabled: page <= 1 })}
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`ellipsis-${i}`} className="px-1 text-ink-muted" aria-hidden>
              …
            </span>
          ) : (
            <span key={p}>{renderControl(p, String(p), { current: p === page })}</span>
          )
        )}
        {renderControl(page + 1, 'Next', { disabled: page >= totalPages })}
      </div>
    </nav>
  );
}

function visiblePages(page: number, totalPages: number): Array<number | '…'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const set = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  if (page <= 3) {
    set.add(2);
    set.add(3);
    set.add(4);
  }
  if (page >= totalPages - 2) {
    set.add(totalPages - 1);
    set.add(totalPages - 2);
    set.add(totalPages - 3);
  }

  const sorted = [...set].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const out: Array<number | '…'> = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i]! - sorted[i - 1]! > 1) out.push('…');
    out.push(sorted[i]!);
  }
  return out;
}
