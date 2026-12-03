import { Job } from '@/lib/types';
import { formatUpdated } from '@/lib/data';

export function SourceLine({ job, showUpdated = true }: { job: Job; showUpdated?: boolean }) {
  return (
    <p className="font-mono text-[11px] leading-relaxed text-ink-muted">
      Source: {job.source === 'Job Bank' ? 'Job Bank' : 'Employer site'}
      {showUpdated && <> · last updated {formatUpdated()}</>}
    </p>
  );
}
