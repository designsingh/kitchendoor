import type { Metadata } from 'next';
import { HomeClient } from '@/components/HomeClient';
import { pageMeta } from '@/lib/site';

const HOME_TITLE = '86list: restaurant job reviews & pay (Toronto & GTA)';
const base = pageMeta({
  title: HOME_TITLE,
  description:
    'Worked in a Toronto or GTA kitchen, bar or dining room? Rate it anonymously in about 60 seconds: pay, tips, scheduling, management, safety. No sign-up. Real jobs listed too.',
  path: '/',
});
export const metadata: Metadata = { ...base, title: { absolute: HOME_TITLE } };

export default function HomePage() {
  return (
    <HomeClient />
  );
}
