import { notFound } from 'next/navigation';
import { venues, jobs } from '@/lib/data';
import { VenueDetailClient } from '@/components/VenueDetailClient';

export function generateStaticParams() {
  return venues.map((venue) => ({ id: venue.id }));
}

export default async function VenuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const venue = venues.find((v) => v.id === id);

  if (!venue) {
    notFound();
  }

  const venueJobs = jobs.filter((j) => j.venueId === id);

  return <VenueDetailClient venue={venue} venueJobs={venueJobs} />;
}
