import { REQUEST_INBOX } from './request-inbox';

export type FeaturedRequest = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  jobTitle: string;
  role: string;
  notes: string;
};

export type FeaturedRequestResult =
  | { ok: true; delivery: 'local' | 'formsubmit' | 'mailto' }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFeaturedRequest(
  data: FeaturedRequest
): Partial<Record<keyof FeaturedRequest, string>> {
  const errors: Partial<Record<keyof FeaturedRequest, string>> = {};

  if (!data.businessName.trim()) errors.businessName = 'Business or venue name is required.';
  if (!data.contactName.trim()) errors.contactName = 'Contact name is required.';
  if (!data.contactEmail.trim()) {
    errors.contactEmail = 'Contact email is required.';
  } else if (!EMAIL_RE.test(data.contactEmail.trim())) {
    errors.contactEmail = 'Enter a valid email address.';
  }
  if (!data.jobTitle.trim()) errors.jobTitle = 'Job title is required.';
  if (!data.role.trim()) errors.role = 'Role is required.';

  return errors;
}

function buildMailtoBody(data: FeaturedRequest): string {
  const lines = [
    `Business / venue: ${data.businessName.trim()}`,
    `Contact name: ${data.contactName.trim()}`,
    `Contact email: ${data.contactEmail.trim()}`,
    `Phone: ${data.phone.trim() || '(not provided)'}`,
    `Job title: ${data.jobTitle.trim()}`,
    `Role: ${data.role.trim()}`,
    '',
    'Notes:',
    data.notes.trim() || '(none)',
    '',
    'Requested: Featured listing — $49 CAD / 7 days',
  ];
  return lines.join('\n');
}

/**
 * Collect a Featured request client-side.
 * When REQUEST_INBOX is empty, succeed locally (no network).
 * When set, try Formsubmit.co, then fall back to mailto.
 */
export async function submitFeaturedRequest(
  data: FeaturedRequest
): Promise<FeaturedRequestResult> {
  const errors = validateFeaturedRequest(data);
  if (Object.keys(errors).length > 0) {
    return { ok: false, error: Object.values(errors)[0] ?? 'Please fix the form.' };
  }

  const inbox = REQUEST_INBOX.trim();
  if (!inbox) {
    return { ok: true, delivery: 'local' };
  }

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(inbox)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Featured listing request — ${data.businessName.trim()}`,
        businessName: data.businessName.trim(),
        contactName: data.contactName.trim(),
        contactEmail: data.contactEmail.trim(),
        phone: data.phone.trim() || '(not provided)',
        jobTitle: data.jobTitle.trim(),
        role: data.role.trim(),
        notes: data.notes.trim() || '(none)',
        offer: 'Featured listing — $49 CAD / 7 days',
      }),
    });

    if (response.ok) {
      return { ok: true, delivery: 'formsubmit' };
    }
  } catch {
    // Fall through to mailto
  }

  const subject = encodeURIComponent(
    `Featured listing request — ${data.businessName.trim()}`
  );
  const body = encodeURIComponent(buildMailtoBody(data));
  window.location.href = `mailto:${inbox}?subject=${subject}&body=${body}`;
  return { ok: true, delivery: 'mailto' };
}
