/** Jobs shown per page on the home board and /jobs. */
export const JOBS_PER_PAGE = 20;

export type PageSlice<T> = {
  page: number;
  totalPages: number;
  total: number;
  items: T[];
  startIndex: number;
  endIndex: number;
};

export function paginate<T>(items: T[], page: number, pageSize = JOBS_PER_PAGE): PageSlice<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = total === 0 ? 0 : (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, total);
  return {
    page: safePage,
    totalPages,
    total,
    items: items.slice(startIndex, endIndex),
    startIndex,
    endIndex,
  };
}

/**
 * Build a pathname+query href for job list pagination.
 * Paths use a trailing slash so they match next.config trailingSlash + basePath.
 * Page 1 omits the query string.
 */
export function jobsListHref(basePath: '/jobs/' | '/', page: number): string {
  if (page <= 1) return basePath;
  return `${basePath}?page=${page}`;
}

export function parsePageParam(raw: string | null | undefined): number {
  const n = Number.parseInt(raw ?? '1', 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}
