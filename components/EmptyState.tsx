import { Doodle } from '@/components/Doodle';
import type { DoodleName } from '@/lib/doodles';

interface EmptyStateProps {
  title: string;
  doodle?: DoodleName;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action, doodle }: EmptyStateProps) {
  return (
    <div className="border-2 border-dashed border-ink-muted bg-surface px-6 py-10 text-center">
      {doodle && <Doodle name={doodle} size={52} className="mx-auto mb-2 text-ink-muted" />}
      <h3 className="font-display text-xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
