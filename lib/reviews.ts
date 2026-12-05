import { ReviewRole, WorkAgain } from './types';

export const reviewRoles: { value: ReviewRole; label: string }[] = [
  { value: 'line-cook', label: 'Line cook' },
  { value: 'prep-cook', label: 'Prep' },
  { value: 'dishwasher', label: 'Dish' },
  { value: 'chef', label: 'Chef / sous' },
  { value: 'server', label: 'Server' },
  { value: 'bartender', label: 'Bartender' },
  { value: 'host', label: 'Host' },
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
};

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
