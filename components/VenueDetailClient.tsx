'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Job, Review, Venue, JobRole } from '@/lib/types';
import { roleLabels } from '@/lib/filters';
import { formatUpdated } from '@/lib/data';
import { loadDemoReviews, saveDemoReview } from '@/lib/demo-storage';
import { SiteShell } from '@/components/SiteShell';
import { ReviewCard } from '@/components/ReviewCard';
import { RatingBar } from '@/components/RatingBar';
import { EmptyState } from '@/components/EmptyState';
import { JobCard } from '@/components/JobCard';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';

function StarPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-soft">{label}</legend>
      <div className="mt-2 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex h-11 w-11 items-center justify-center rounded-lg text-xl transition-colors ${
              n <= value ? 'bg-door-soft text-door' : 'bg-surface-2 text-ink-muted hover:bg-line'
            }`}
            aria-label={`${n} out of 5`}
            aria-pressed={n <= value}
          >
            ★
          </button>
        ))}
        <span className="ml-2 font-mono text-sm text-ink-muted">{value}/5</span>
      </div>
    </fieldset>
  );
}

export function VenueDetailClient({
  venue,
  venueJobs,
}: {
  venue: Venue;
  venueJobs: Job[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [demoReviews, setDemoReviews] = useState<Review[]>([]);
  const [formData, setFormData] = useState({
    role: '',
    duration: '',
    kitchenConditions: 3,
    staffTreatment: 3,
    payAccuracy: 3,
    scheduling: 3,
    workLifeBalance: 3,
    pros: '',
    cons: '',
    advice: '',
  });

  useEffect(() => {
    setDemoReviews(loadDemoReviews(venue.id));
  }, [venue.id]);

  const reviews = demoReviews;

  const averages =
    reviews.length === 0
      ? null
      : {
          kitchenConditions:
            reviews.reduce((s, r) => s + r.ratings.kitchenConditions, 0) / reviews.length,
          staffTreatment:
            reviews.reduce((s, r) => s + r.ratings.staffTreatment, 0) / reviews.length,
          payAccuracy: reviews.reduce((s, r) => s + r.ratings.payAccuracy, 0) / reviews.length,
          scheduling: reviews.reduce((s, r) => s + r.ratings.scheduling, 0) / reviews.length,
          workLifeBalance:
            reviews.reduce((s, r) => s + r.ratings.workLifeBalance, 0) / reviews.length,
        };

  const address = [
    venue.location.street,
    venue.location.neighbourhood
      ? `${venue.location.neighbourhood}, ${venue.location.city}`
      : venue.location.city,
    'ON',
    venue.location.postalCode,
  ]
    .filter(Boolean)
    .join(', ');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const review: Review = {
      id: `demo-${Date.now()}`,
      venueId: venue.id,
      role: formData.role as JobRole,
      employmentDuration: formData.duration,
      ratings: {
        kitchenConditions: formData.kitchenConditions,
        staffTreatment: formData.staffTreatment,
        payAccuracy: formData.payAccuracy,
        scheduling: formData.scheduling,
        workLifeBalance: formData.workLifeBalance,
      },
      pros: formData.pros,
      cons: formData.cons,
      advice: formData.advice || undefined,
      postedDate: new Date().toISOString().slice(0, 10),
    };
    saveDemoReview(review);
    setDemoReviews(loadDemoReviews(venue.id));
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setShowForm(false);
      setFormData({
        role: '',
        duration: '',
        kitchenConditions: 3,
        staffTreatment: 3,
        payAccuracy: 3,
        scheduling: 3,
        workLifeBalance: 3,
        pros: '',
        cons: '',
        advice: '',
      });
    }, 2200);
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door';
  const textareaClass =
    'mt-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door';

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#venues"
            className="inline-flex items-center text-sm font-medium text-ink-muted hover:text-door"
          >
            ← Back to venues
          </Link>
          <FeaturedHiringLink />
        </div>

        <header className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <p className="text-sm font-medium text-door">Hiring now</p>
          <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">{venue.name}</h1>
          <p className="mt-2 text-ink-muted">{address}</p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {venue.officialSite ? (
              <a
                href={venue.officialSite}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-door hover:text-door-hover"
              >
                Official site ↗
              </a>
            ) : (
              <span className="text-ink-muted">Official site not listed in the posting</span>
            )}
          </div>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-muted">
            Listed because this employer has a current public posting. Source:{' '}
            {venue.sources.join(' / ')} · last updated {formatUpdated()}
          </p>
          {reviews.length > 0 && (
            <p className="mt-4 text-sm text-ink-muted">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} saved in this
              browser only (not published).
            </p>
          )}
        </header>

        {averages && (
          <section className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl text-ink">Category averages</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <RatingBar label="Kitchen conditions" value={averages.kitchenConditions} />
              <RatingBar label="Staff treatment" value={averages.staffTreatment} />
              <RatingBar label="Pay accuracy & tip fairness" value={averages.payAccuracy} />
              <RatingBar label="Scheduling" value={averages.scheduling} />
              <RatingBar label="Work-life balance" value={averages.workLifeBalance} />
            </div>
          </section>
        )}

        <div className="mt-6">
          {!showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex h-12 items-center rounded-xl bg-door px-5 text-sm font-semibold text-white shadow-door hover:bg-door-hover"
            >
              Write an anonymous review
            </button>
          ) : (
            <section className="rounded-2xl border border-dashed border-door-muted bg-surface p-5 shadow-card sm:p-6">
              <h2 className="font-display text-2xl text-ink">Anonymous review</h2>
              <p className="mt-2 text-sm text-ink-muted">
                No names or accounts.
              </p>
              <p className="mt-2 rounded-lg bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
                Preview: reviews open soon. For now your review stays in this browser and is not
                published.
              </p>

              {submitted ? (
                <p className="mt-8 text-center font-semibold text-success" role="status">
                  Saved in this browser only. Reviews open publicly soon.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="role" className="text-sm font-medium text-ink-soft">
                        Your role
                      </label>
                      <select
                        id="role"
                        required
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">Select role</option>
                        {Object.entries(roleLabels).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="duration" className="text-sm font-medium text-ink-soft">
                        How long did you work here?
                      </label>
                      <input
                        id="duration"
                        required
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        placeholder="e.g. 8 months"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-4 rounded-xl bg-surface-2 p-4">
                    <p className="text-sm font-semibold text-ink">Rate your experience</p>
                    <StarPicker
                      label="Kitchen conditions (heat, equipment, cleanliness, safety)"
                      value={formData.kitchenConditions}
                      onChange={(v) => setFormData({ ...formData, kitchenConditions: v })}
                    />
                    <StarPicker
                      label="Staff treatment (management, harassment, respect)"
                      value={formData.staffTreatment}
                      onChange={(v) => setFormData({ ...formData, staffTreatment: v })}
                    />
                    <StarPicker
                      label="Pay accuracy & tip fairness"
                      value={formData.payAccuracy}
                      onChange={(v) => setFormData({ ...formData, payAccuracy: v })}
                    />
                    <StarPicker
                      label="Scheduling"
                      value={formData.scheduling}
                      onChange={(v) => setFormData({ ...formData, scheduling: v })}
                    />
                    <StarPicker
                      label="Work-life balance"
                      value={formData.workLifeBalance}
                      onChange={(v) => setFormData({ ...formData, workLifeBalance: v })}
                    />
                  </div>

                  <div>
                    <label htmlFor="pros" className="text-sm font-medium text-ink-soft">
                      Pros
                    </label>
                    <textarea
                      id="pros"
                      required
                      rows={3}
                      value={formData.pros}
                      onChange={(e) => setFormData({ ...formData, pros: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="cons" className="text-sm font-medium text-ink-soft">
                      Cons
                    </label>
                    <textarea
                      id="cons"
                      required
                      rows={3}
                      value={formData.cons}
                      onChange={(e) => setFormData({ ...formData, cons: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="advice" className="text-sm font-medium text-ink-soft">
                      Advice for future staff (optional)
                    </label>
                    <textarea
                      id="advice"
                      rows={2}
                      value={formData.advice}
                      onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
                      className={textareaClass}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="h-11 rounded-lg bg-door px-5 text-sm font-semibold text-white hover:bg-door-hover"
                    >
                      Submit review
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="h-11 rounded-lg border border-line px-5 text-sm font-medium text-ink-soft hover:bg-surface-2"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-ink">Employee reviews</h2>
          <div className="mt-5 space-y-5">
            {reviews.length === 0 ? (
              <EmptyState
                title="No reviews yet: be the first, it's anonymous"
                description="Worked here? Share pay accuracy, tip handling, kitchen conditions and scheduling, with no name attached."
              />
            ) : (
              reviews.map((review) => <ReviewCard key={review.id} review={review} />)
            )}
          </div>
        </section>

        {venueJobs.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl text-ink">Open roles here</h2>
            <div className="mt-5 space-y-4">
              {venueJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
