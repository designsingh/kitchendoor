import { SourceCapture } from '@/components/SourceCapture';
import type { Metadata } from "next";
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
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://86list.ca"),
  title: "86list: rate your restaurant job (Toronto & GTA)",
  description:
    "Worked in a Toronto or GTA kitchen, bar or dining room? Rate it anonymously in about 60 seconds: pay, tips, scheduling, management, safety. No sign-up. Real jobs listed too.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  other: {
    robots: "noindex,nofollow",
  },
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
      </body>
    </html>
  );
}
