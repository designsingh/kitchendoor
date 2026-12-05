import { REVIEWS_LIVE } from '@/lib/review-config';

/** The honest strip at the very top. Says what is real and what isn't open yet. */
export function PreviewNote() {
  return (
    <div role="status" className="bg-ink px-4 py-2 text-center text-[13px] leading-snug text-cream">
      {REVIEWS_LIVE ? (
        <>Early days: reviews are read by a person before they go up. Jobs and places are real.</>
      ) : (
        <>
          <span className="font-bold text-[#FFE45C]">Heads up:</span> reviews aren&apos;t open yet
          (no reviews exist, nothing here is made up). The places and jobs are real.
        </>
      )}
    </div>
  );
}
