import { Review } from './types';

const REVIEW_KEY = 'kitchendoor.demo.reviews';
const EMPLOYER_DRAFT_KEY = 'kitchendoor.demo.employerDraft';

export function loadDemoReviews(venueId: string): Review[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as Review[];
    return all.filter((r) => r.venueId === venueId);
  } catch {
    return [];
  }
}

export function saveDemoReview(review: Review): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    const all: Review[] = raw ? (JSON.parse(raw) as Review[]) : [];
    all.unshift(review);
    localStorage.setItem(REVIEW_KEY, JSON.stringify(all));
  } catch {
    // ignore quota / private mode
  }
}

export type EmployerDraft = {
  title: string;
  role: string;
  payMin: string;
  payMax: string;
  tipPolicy: string;
  usesAi: boolean;
  isVacancy: boolean;
  updatedAt: string;
};

export function loadEmployerDraft(): EmployerDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(EMPLOYER_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as EmployerDraft) : null;
  } catch {
    return null;
  }
}

export function saveEmployerDraft(draft: EmployerDraft): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EMPLOYER_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}
