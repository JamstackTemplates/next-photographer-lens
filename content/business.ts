import config from '../site.config.json' with { type: 'json' };
import { groupHours, parseOpeningHours, validateHours, type OpeningHours } from '../lib/hours.ts';

export const headline: string = "Pictures that hold the light.";
export const introduction = "Weddings, portraits and commercial work, photographed in the Blue Ridge and finished like darkroom prints.";
export const publicEmail = "studio@silverframephotography.com";
export const publicPhone: string = "+1 828-555-0117";
export const serviceArea: string = "Asheville and Western North Carolina";
export const studioAddress: string = "Studio 4, 12 Battery Park Avenue\nAsheville\nNC\n28801\nUS";
export const openingSchedule = "Tu-Fr 10:00–18:00; Sa 10:00–14:00";
export const founderName: string = "Mara Ellison";
export const foundingYear: string = "2016";

const studioDirections: string = "Across Battery Park Avenue from the Grove Arcade, up the green stairwell.";
const enquiryIntroduction = "Ask about a 2027 wedding date, a studio portrait session, or a commercial shoot in Asheville and the Blue Ridge.";

export interface StudioAddress {
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  formatted: string;
}

export interface Business {
  name: string;
  description: string;
  headline: string;
  introduction: string;
  email: string;
  phone: string;
  phoneHref: string;
  address: StudioAddress | null;
  directions: string;
  mapQuery: string;
  serviceArea: string;
  travelNote: string;
  hours: readonly OpeningHours[];
  enquiries: {
    title: string;
    introduction: string;
    dateNote: string;
    usefulToInclude: readonly string[];
  };
}

const [street = '', city = '', region = '', postalCode = '', country = ''] = studioAddress.split('\n');
export const studioLocality = [city, region].filter(Boolean).join(', ');
const formatted = [street, city, [region, postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
const hours = parseOpeningHours(openingSchedule);

export const studioWordmark = config.name.replace(/\s+Photography$/i, '');
export const filmStock = studioWordmark.toUpperCase() + ' 400';
export const studioHours = groupHours(hours);
export const studioHoursSummary = studioHours.map(({ label, value }) => label + ' ' + value).join(' · ');

export const business: Business = {
  name: config.name,
  description: config.description,
  headline,
  introduction,
  email: publicEmail,
  phone: publicPhone,
  phoneHref: publicPhone ? 'tel:' + publicPhone.replace(/[^\d+]/g, '') : '',
  address: street ? { street, city, region, postalCode, country, formatted } : null,
  directions: studioDirections,
  mapQuery: street ? [formatted, country].filter(Boolean).join(', ') : '',
  serviceArea,
  travelNote: 'Travel is available on enquiry.',
  hours,
  enquiries: {
    title: 'Send an enquiry',
    introduction: enquiryIntroduction,
    dateNote: "Sending an enquiry doesn't hold a date. We’ll reply within two working days, and a date is held only once the studio confirms in writing.",
    usefulToInclude: [
      'What kind of shoot: wedding, elopement, portrait or commercial',
      "Your date or dates, and whether they're flexible",
      'The place or venue, and the town',
      "Who'll be in the frame: the couple and guest count, the family members, or the products",
      "The package you're considering, if any",
      'For commercial work, where the images will be used (web, print, packaging) and for how long',
    ],
  },
};

export function validateBusiness(data: Business = business): void {
  for (const key of ['name', 'description', 'headline', 'introduction', 'email'] as const) {
    if (!data[key].trim()) throw new Error(`business.${key}: required`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    throw new Error('business.email: valid public email required');
  }
  if (data.address && (!data.address.formatted.trim() || !data.address.street.trim() || !data.address.city.trim())) {
    throw new Error('business.address: street, city and formatted address are required');
  }
  if (data.hours.length) validateHours(data.hours);
  if (!data.enquiries.title.trim()) throw new Error('business.enquiries.title: required');
  if (!data.enquiries.introduction.trim()) throw new Error('business.enquiries.introduction: required');
  if (!data.enquiries.dateNote.trim()) throw new Error('business.enquiries.dateNote: required');
  if (!data.enquiries.usefulToInclude.length) {
    throw new Error('business.enquiries.usefulToInclude: include message guidance');
  }
  for (const [i, tip] of data.enquiries.usefulToInclude.entries()) {
    if (!tip.trim()) throw new Error(`business.enquiries.usefulToInclude[${i}]: empty tip`);
  }
}
