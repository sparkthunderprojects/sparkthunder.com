/**
 * Everything the careers page and its apply route share: the option lists,
 * the imprint handling and the validation. The form checks with this in the
 * browser and the API route checks again on the server, so the rules can
 * never drift apart.
 */

export const PRIMARY_ROLES = [
  'Penciler / Inker',
  'Full Sequential Artist (Pencils & Inks)',
  'Comic Book Colorist',
  'Cover & Concept Illustrator',
  'Comic Letterer & Production Designer',
] as const;

export const WEEKLY_CAPACITIES = ['1–2 pages/week', '3–4 pages/week', '5+ pages/week', 'Covers / Concept Art only'] as const;

/** Imprint keys as stored in the database, with the labels people see. */
export const IMPRINTS = [
  { key: 'knightverge', name: 'Knightverge', option: 'Knightverge (Tactical / Sci-Fi)' },
  { key: 'occultinc', name: 'OccultInc', option: 'OccultInc (Supernatural / Occult)' },
  { key: 'shadeveil', name: 'Shadeveil', option: 'Shadeveil (Gothic Academy)' },
  { key: 'vastsands', name: 'Vast Sands', option: 'Vast Sands (Desert Fantasy)' },
] as const;

export type ImprintKey = (typeof IMPRINTS)[number]['key'];
export type PreferredImprint = 'all' | ImprintKey;
export type ReferringImprint = 'direct' | ImprintKey;

export const PREFERRED_IMPRINT_OPTIONS: { value: PreferredImprint; label: string }[] = [
  { value: 'all', label: 'All Sparkthunder Labels' },
  ...IMPRINTS.map((i) => ({ value: i.key, label: i.option })),
];

/**
 * Turns the ?imprint= value into a known imprint key, or null. Case, spaces,
 * hyphens and underscores do not matter ("occult-inc" and "OccultInc" both
 * give "occultinc"). Anything unknown is ignored, so the URL can never put
 * arbitrary text on the page or into the database.
 */
export function normalizeImprint(raw: string | string[] | null | undefined): ImprintKey | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || value.length > 40) return null;
  const key = value.toLowerCase().replace(/[^a-z0-9]/g, '');
  return IMPRINTS.find((i) => i.key === key)?.key ?? null;
}

export function imprintName(key: ImprintKey): string {
  return IMPRINTS.find((i) => i.key === key)?.name ?? key;
}

/** The fields people fill in. All values are strings except the agreement. */
export interface ApplicationInput {
  full_name: string;
  email: string;
  location_timezone: string;
  primary_role: string;
  preferred_imprint: string;
  referring_imprint: string;
  portfolio_url: string;
  sequential_sample_url: string;
  page_rate: string;
  weekly_capacity: string;
  notes: string;
  human_art_wfh_agreed: boolean;
}

export type ApplicationField = keyof ApplicationInput;
export type ApplicationErrors = Partial<Record<ApplicationField, string>>;

/** Strips control characters and trims, so stored text is always plain. */
function clean(value: unknown): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim() : '';
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Accepts a web address with or without the https:// at the front. Only http
 * and https are allowed (never javascript: or data:), and the host must look
 * like a real domain. Returns the cleaned address, or null.
 */
export function cleanUrl(raw: string): string | null {
  let value = raw.trim();
  if (!value || value.length > 500 || /\s/.test(value)) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    if (!url.hostname.includes('.') || url.hostname.endsWith('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function length(value: string, min: number, max: number, label: string): string | null {
  if (value.length < min) return `${label} is required.`;
  if (value.length > max) return `${label} must be ${max} characters or fewer.`;
  return null;
}

export type ValidationResult =
  | { ok: true; data: ApplicationInput }
  | { ok: false; errors: ApplicationErrors };

/** Checks and cleans a whole application. Works on anything, including a hostile request body. */
export function validateApplication(input: unknown): ValidationResult {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const errors: ApplicationErrors = {};

  const full_name = clean(src.full_name);
  const email = clean(src.email).toLowerCase();
  const location_timezone = clean(src.location_timezone);
  const primary_role = clean(src.primary_role);
  const preferredRaw = clean(src.preferred_imprint) || 'all';
  const referringRaw = clean(src.referring_imprint);
  const portfolioRaw = clean(src.portfolio_url);
  const sampleRaw = clean(src.sequential_sample_url);
  const page_rate = clean(src.page_rate);
  const weekly_capacity = clean(src.weekly_capacity);
  const notes = typeof src.notes === 'string' ? src.notes.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim() : '';
  const agreed = src.human_art_wfh_agreed === true;

  const nameError = length(full_name, 2, 120, 'Full legal name');
  if (nameError) errors.full_name = nameError;

  if (!email) errors.email = 'Email address is required.';
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = 'Enter a valid email address.';

  const locationError = length(location_timezone, 2, 120, 'Country and timezone');
  if (locationError) errors.location_timezone = locationError;

  if (!(PRIMARY_ROLES as readonly string[]).includes(primary_role)) errors.primary_role = 'Choose the role you are applying for.';

  const preferred_imprint = PREFERRED_IMPRINT_OPTIONS.some((o) => o.value === preferredRaw) ? preferredRaw : 'all';
  const referring_imprint = normalizeImprint(referringRaw) ?? 'direct';

  const portfolio_url = cleanUrl(portfolioRaw);
  if (!portfolioRaw) errors.portfolio_url = 'Portfolio URL is required.';
  else if (!portfolio_url) errors.portfolio_url = 'Enter a full web address, such as https://yourname.artstation.com.';

  const sequential_sample_url = cleanUrl(sampleRaw);
  if (!sampleRaw) errors.sequential_sample_url = 'A sequential sample link is required.';
  else if (!sequential_sample_url) errors.sequential_sample_url = 'Enter a full web address that opens your sequential pages.';

  const rateError = length(page_rate, 2, 120, 'Page rate');
  if (rateError) errors.page_rate = rateError;

  if (!(WEEKLY_CAPACITIES as readonly string[]).includes(weekly_capacity)) errors.weekly_capacity = 'Choose your weekly capacity.';

  if (notes.length > 3000) errors.notes = 'Notes must be 3,000 characters or fewer.';

  if (!agreed) errors.human_art_wfh_agreed = 'You need to confirm this to apply.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      full_name,
      email,
      location_timezone,
      primary_role,
      preferred_imprint,
      referring_imprint,
      portfolio_url: portfolio_url as string,
      sequential_sample_url: sequential_sample_url as string,
      page_rate,
      weekly_capacity,
      notes,
      human_art_wfh_agreed: true,
    },
  };
}
