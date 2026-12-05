import type { Metadata } from 'next';
import { HomeClient } from '@/components/HomeClient';
import { JsonLd } from '@/components/JsonLd';
import { siteLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/site';

const base = pageMeta({
  title: '86list: anonymous restaurant job reviews & pay (Toronto & GTA)',
  description:
    'Worked in a Toronto or GTA kitchen, bar or dining room? Rate it anonymously in about 60 seconds: pay, tips, scheduling, management, safety. No sign-up. Real jobs listed too.',
  path: '/',
});
export const metadata: Metadata = { ...base, title: { absolute: '86list: anonymous restaurant job reviews & pay (Toronto & GTA)' } };

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteLd()} />
      <HomeClient />
    </>
  );
}
