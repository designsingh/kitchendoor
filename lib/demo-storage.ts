const EMPLOYER_DRAFT_KEY = 'kitchendoor.demo.employerDraft';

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
