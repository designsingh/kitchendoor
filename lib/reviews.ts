import { ReviewRole, WorkAgain } from './types';

export const reviewRoles: { value: ReviewRole; label: string }[] = [
  { value: 'line-cook', label: 'Line cook' },
  { value: 'prep-cook', label: 'Prep' },
  { value: 'dishwasher', label: 'Dish' },
  { value: 'chef', label: 'Chef / sous' },
  { value: 'server', label: 'Server' },
  { value: 'bartender', label: 'Bartender' },
  { value: 'host', label: 'Host' },
  { value: 'barista', label: 'Barista' },
  { value: 'counter', label: 'Counter / cashier' },
  { value: 'other-boh', label: 'Other: back of house' },
  { value: 'other-foh', label: 'Other: front of house' },
];

export const whenOptions = [
  { value: 'now', label: 'Work here now' },
  { value: 'under-1y', label: 'Left < 1 yr ago' },
  { value: '1-3y', label: 'Left 1-3 yrs ago' },
];

export type Rated = 'pay' | 'tips' | 'scheduling' | 'management' | 'safety';

/** Each row: one tap, 1-5. Wording is first-person, about what happened. */
export const ratedQuestions: {
  key: Rated;
  q: string;
  low: string;
  high: string;
  allowNone?: string;
}[] = [
  { key: 'pay', q: 'Pay: paid right and on time?', low: 'Got shorted', high: 'Paid right' },
  {
    key: 'tips',
    q: 'Tips: handled fairly?',
    low: 'Skimmed / unclear',
    high: 'Fair & clear',
    allowNone: 'No tips here',
  },
  { key: 'scheduling', q: 'Scheduling: schedule respected?', low: 'Chaos', high: 'Solid' },
  { key: 'management', q: 'Management: treated like a person?', low: 'Toxic', high: 'Good people' },
  { key: 'safety', q: 'Safety: safe, clean, breaks happen?', low: 'Sketchy', high: 'Safe' },
];

export const againOptions: { value: WorkAgain; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'no', label: 'Nope' },
];

export type ReviewDraft = {
  venueId: string | null;
  venueName: string;
  venueArea: string;
  isNewVenue: boolean;
  role: ReviewRole | '';
  when: string;
  overall: number;
  pay: number;
  tips: number | 'none';
  scheduling: number;
  management: number;
  safety: number;
  again: WorkAgain | '';
  text: string;
  /** optional pay data; strings so the inputs stay controlled */
  wage: string;
  tipsShift: string;
  tipout: string;
  year: string;
  /** optional "Tips and pay details": '' = skipped */
  tipBasis: '' | 'sales' | 'tips' | 'unsure';
  mgrShare: '' | Ynu;
  tipBreakdown: '' | Ynu;
  trialShift: '' | Ynu;
  trialHours: string;
  payOnTime: '' | Ynu;
};

export type Ynu = 'yes' | 'no' | 'unsure';
export const ynuOptions: { value: Ynu; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'Not sure' },
];
export const tipBasisOptions: { value: 'sales' | 'tips' | 'unsure'; label: string }[] = [
  { value: 'sales', label: 'Sales' },
  { value: 'tips', label: 'Tips I got' },
  { value: 'unsure', label: 'Not sure' },
];
/** The optional yes/no rows. Wording is first-person and about what happened to you. */
export const detailQuestions: { key: 'mgrShare' | 'tipBreakdown' | 'trialShift' | 'payOnTime'; q: string }[] = [
  { key: 'mgrShare', q: 'Did managers or supervisors take a share of the tips?' },
  { key: 'tipBreakdown', q: 'Did they show you how the tip pool or tip-out is worked out?' },
  { key: 'trialShift', q: 'Did they ask you to do an unpaid trial shift or stage?' },
  { key: 'payOnTime', q: 'Did your pay always arrive on time?' },
];

export const emptyDraft: ReviewDraft = {
  venueId: null,
  venueName: '',
  venueArea: '',
  isNewVenue: false,
  role: '',
  when: '',
  overall: 0,
  pay: 0,
  tips: 0,
  scheduling: 0,
  management: 0,
  safety: 0,
  again: '',
  text: '',
  wage: '',
  tipsShift: '',
  tipout: '',
  year: '',
  tipBasis: '',
  mgrShare: '',
  tipBreakdown: '',
  trialShift: '',
  trialHours: '',
  payOnTime: '',
};

export const TEXT_MAX = 600;

export function missingRequired(d: ReviewDraft, ownExperience: boolean): string[] {
  const m: string[] = [];
  if (!d.venueName.trim()) m.push('the place');
  if (d.isNewVenue && !d.venueArea.trim()) m.push('the neighbourhood or city');
  if (!d.role) m.push('your role');
  if (!d.overall) m.push('overall rating');
  if (!d.again) m.push('would you work here again');
  if (!ownExperience) m.push('the "this is my own experience" tick');
  return m;
}

export const PAY_LIMITS = { wageMin: 10, wageMax: 200, tipsMax: 2000, tipoutMax: 50, yearMin: 2015, trialHoursMin: 0.5, trialHoursMax: 40 };

/** Problems with the optional pay fields (blank is fine). */
export function payProblems(d: ReviewDraft): string[] {
  const out: string[] = [];
  const chk = (raw: string, min: number, max: number, name: string) => {
    if (!raw.trim()) return;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < min || n > max) out.push(name);
  };
  chk(d.wage, PAY_LIMITS.wageMin, PAY_LIMITS.wageMax, `hourly wage ($${PAY_LIMITS.wageMin}-$${PAY_LIMITS.wageMax})`);
  chk(d.tipsShift, 0, PAY_LIMITS.tipsMax, `tips per shift ($0-$${PAY_LIMITS.tipsMax})`);
  chk(d.tipout, 0, PAY_LIMITS.tipoutMax, `tip-out (0-${PAY_LIMITS.tipoutMax}%)`);
  if (d.trialShift === 'yes') chk(d.trialHours, PAY_LIMITS.trialHoursMin, PAY_LIMITS.trialHoursMax, `trial shift hours (${PAY_LIMITS.trialHoursMin}-${PAY_LIMITS.trialHoursMax})`);
  chk(d.year, PAY_LIMITS.yearMin, new Date().getFullYear(), `year (${PAY_LIMITS.yearMin} or later)`);
  return out;
}
