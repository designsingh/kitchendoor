import type { Metadata } from 'next';

// Always noindex, launched or not.
export const metadata: Metadata = {
  title: 'Moderation',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
