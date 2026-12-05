export function todayToronto(): string;
export function jobIsOpen(job: { validThrough?: string | null }, today?: string): boolean;
export function indexableVenueIds(jobs: { venueId?: string | null; validThrough?: string | null }[], reviewStats: Record<string, { n: number }>, today?: string): Set<string>;
