import { business, founderName, foundingYear } from '../content/business.ts';
import { packages } from '../content/packages.ts';
import { absoluteUrl } from './paths.ts';

/**
 * Schema.org ProfessionalService derived from content/business.ts and content/packages.ts.
 */
export function businessStructuredData() {
  const url = absoluteUrl('/');
  const openingHoursSpecification = business.hours
    .filter((entry): entry is { day: typeof entry.day; opens: string; closes: string } =>
      Boolean(entry.opens && entry.closes),
    )
    .map(entry => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${entry.day}`,
      opens: entry.opens,
      closes: entry.closes,
    }));

  const makesOffer = packages.map(pkg => ({
    '@type': 'Offer',
    name: `${pkg.name} (${pkg.category})`,
    priceCurrency: 'USD',
    price: pkg.priceFrom,
    itemOffered: {
      '@type': 'Service',
      name: pkg.name,
      description: `${pkg.coverage}, ${pkg.images} images, delivery in ${pkg.delivery}.`,
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: business.name,
    description: business.description,
    email: business.email,
    ...(business.phone ? { telephone: business.phone } : {}),
    ...(url ? { url } : {}),
    ...(founderName ? { founder: { '@type': 'Person', name: founderName, jobTitle: 'Photographer' } } : {}),
    ...(/^\d{4}$/.test(foundingYear) ? { foundingDate: foundingYear } : {}),
    ...(business.address ? {
      address: {
        '@type': 'PostalAddress',
        streetAddress: business.address.street,
        addressLocality: business.address.city,
        ...(business.address.region ? { addressRegion: business.address.region } : {}),
        ...(business.address.postalCode ? { postalCode: business.address.postalCode } : {}),
        addressCountry: business.address.country,
      },
    } : {}),
    ...(business.serviceArea ? { areaServed: business.serviceArea } : {}),
    ...(openingHoursSpecification.length ? { openingHoursSpecification } : {}),
    makesOffer,
  };
}

/** Prevent content containing a closing script tag from escaping JSON-LD. */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
