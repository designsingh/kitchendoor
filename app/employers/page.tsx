import type { Metadata } from 'next';
import { EmployersClient } from '@/components/EmployersClient';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'For employers: hiring restaurant staff in the GTA',
  description:
    'Post free with clear pay and tips, build a transparent job posting, or ask for a Featured spot on 86list. Ontario pay-transparency basics included.',
  path: '/employers/',
});

export default function EmployersPage() {
  return <EmployersClient />;
}
