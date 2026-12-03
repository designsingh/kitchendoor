'use client';

import { JobFilters as Filters, JobRole, EmploymentType } from '@/lib/types';
import { roleLabels } from '@/lib/filters';

interface JobFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  cities: string[];
  neighbourhoods: string[];
  resultCount: number;
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

const selectClass =
  'h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door';

export function JobFiltersPanel({
  filters,
  onChange,
  cities,
  neighbourhoods,
  resultCount,
}: JobFiltersProps) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <aside
      className="rounded-xl border border-line bg-surface p-4 shadow-card sm:p-5"
      aria-label="Job filters"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg text-ink">Filters</h2>
        <span className="font-mono text-xs text-ink-muted">{resultCount} jobs</span>
      </div>

      <div className="space-y-4">
        <Field label="Role" id="filter-role">
          <select
            id="filter-role"
            className={selectClass}
            value={filters.role || ''}
            onChange={(e) =>
              set({ role: (e.target.value || undefined) as JobRole | undefined })
            }
          >
            <option value="">All roles</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="City" id="filter-city">
          <select
            id="filter-city"
            className={selectClass}
            value={filters.city || ''}
            onChange={(e) => set({ city: e.target.value || undefined })}
          >
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Neighbourhood" id="filter-hood">
          <select
            id="filter-hood"
            className={selectClass}
            value={filters.neighbourhood || ''}
            onChange={(e) => set({ neighbourhood: e.target.value || undefined })}
          >
            <option value="">All neighbourhoods</option>
            {neighbourhoods.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Employment" id="filter-type">
          <select
            id="filter-type"
            className={selectClass}
            value={filters.employmentType || ''}
            onChange={(e) =>
              set({
                employmentType: (e.target.value || undefined) as EmploymentType | undefined,
              })
            }
          >
            <option value="">All types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
          </select>
        </Field>

        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-line px-3 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={!!filters.payDisclosedOnly}
            onChange={(e) => set({ payDisclosedOnly: e.target.checked || undefined })}
            className="h-4 w-4 accent-[var(--color-door,#c2410c)]"
          />
          Only jobs that state pay
        </label>

        <button
          type="button"
          onClick={() => onChange({})}
          className="h-11 w-full rounded-lg border border-line text-sm font-medium text-ink-soft hover:bg-surface-2 transition-colors"
        >
          Clear filters
        </button>
      </div>
    </aside>
  );
}
