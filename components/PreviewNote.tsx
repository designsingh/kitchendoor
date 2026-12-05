'use client';

import { useReviewsLive } from '@/lib/reviews-api';

/** The honest strip at the very top. Says what is real and what isn't open yet. */
export function PreviewNote() {
  const live = useReviewsLive();
  return (
    <div role="status" className="bg-ink px-4 py-2 text-center text-[13px] leading-snug text-cream">
      {live === 'live' ? (
        <>
          <span className="font-bold text-[#FFE45C]">Early days:</span> every review is read by a
          person before it goes up. Places and jobs are real; nothing here is made up.
        </>
      ) : (
        <>
          <span className="font-bold text-[#FFE45C]">Heads up:</span> reviews aren&apos;t open yet
          (no reviews exist, nothing here is made up). The places and jobs are real.
        </>
      )}
    </div>
  );
}
