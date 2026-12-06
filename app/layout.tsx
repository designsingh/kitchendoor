import { SourceCapture } from '@/components/SourceCapture';
import type { Metadata } from "next";
import { robotsFor, SITE_URL } from "@/lib/site";
import { Special_Elite, IBM_Plex_Mono, Caveat } from "next/font/google";
import "./globals.css";

// Typewriter for big type, plain mono for everything you read, marker for the odd scribble.
const specialElite = Special_Elite({
  variable: "--font-elite",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
  // decorative scribbles only: don't let a 75KB font compete with the page's critical resources
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: '86list: rate your restaurant job (Toronto & GTA)', template: '%s | 86list' },
  description:
    'Worked in a Toronto or GTA kitchen, bar or dining room? Rate it anonymously in about 60 seconds: pay, tips, scheduling, management, safety. No sign-up. Real jobs listed too.',
  // Pages set their own robots via pageMeta(); this is the fallback and follows the launch flag.
  robots: robotsFor(true),
  applicationName: '86list',
  openGraph: { siteName: '86list', locale: 'en_CA', type: 'website' },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${specialElite.variable} ${plexMono.variable} ${caveat.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink antialiased">
        <SourceCapture />
        {children}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "e079bcee4b924c25bd62e21714f7feb8"}'
        />
      </body>
    </html>
  );
}
