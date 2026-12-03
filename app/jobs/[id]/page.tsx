import { notFound } from 'next/navigation';
import { jobs, venues } from '@/lib/data';
import { JobDetailClient } from '@/components/JobDetailClient';

export function generateStaticParams() {
  return jobs.map((job) => ({ id: job.id }));
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = jobs.find((j) => j.id === id);
  const venue = job ? venues.find((v) => v.id === job.venueId) : null;

  if (!job || !venue) {
    notFound();
  }

  return <JobDetailClient job={job} venue={venue} />;
}
