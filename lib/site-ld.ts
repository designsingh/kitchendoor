import { abs, SITE_NAME } from './site';

type LD = Record<string, unknown>;

/** The one Organization every page refers to by @id. Real facts only: no social profiles or founders are listed because
 *  there is nothing public to point at yet. */
export const ORG_ID = abs('/#organization');
export const orgRef = { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, url: abs('/') } as const;

export const siteLd = (): LD[] => [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: '86list.ca',
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs('/apple-icon.png'), width: 180, height: 180 },
    description:
      'An independent site for Toronto and GTA hospitality workers: anonymous workplace reviews, pay by role, real job postings and plain-English guides.',
    areaServed: { '@type': 'AdministrativeArea', name: 'Greater Toronto Area, Ontario, Canada' },
    foundingLocation: { '@type': 'Place', name: 'Toronto, Ontario, Canada' },
    knowsAbout: ['Restaurant workplace reviews', 'Restaurant wages and tips in Ontario', 'Hospitality jobs in Toronto', 'Ontario Employment Standards Act for restaurant workers'],
    publishingPrinciples: abs('/about/'),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website'),
    name: SITE_NAME,
    url: abs('/'),
    description: 'Anonymous workplace reviews, pay data and real jobs for Toronto and GTA restaurant workers.',
    inLanguage: 'en-CA',
    publisher: { '@id': ORG_ID },
  },
];

