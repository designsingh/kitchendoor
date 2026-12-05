'use client';

import { useEffect } from 'react';
import { getFrom } from '@/lib/reviews-api';

/** Remembers ?from=label for this tab (campaign attribution only; no cookie, nothing sent until a review is submitted). */
export function SourceCapture() {
  useEffect(() => {
    getFrom();
  }, []);
  return null;
}
