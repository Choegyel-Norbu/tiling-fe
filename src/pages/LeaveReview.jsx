import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle, Clock, Loader2, Star } from 'lucide-react';
import { contentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';
import { SEO, SEO_CONFIG } from '../components/utils/SEO';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1';

export function LeaveReview() {
  const { user } = useAuth();
  const userId = user?.id;
  const userName = user?.name;
  const [form, setForm] = useState({ authorName: '', location: '', quote: '', rating: 0 });
  const [existing, setExisting] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setIsLoading(true);
    contentAPI.getMyReview()
      .then((response) => {
        if (!active) return;
        const review = response.data;
        setExisting(review ?? null);
        setForm(review
          ? { authorName: review.authorName, location: review.location ?? '', quote: review.quote, rating: review.rating }
          : { authorName: userName ?? '', location: '', quote: '', rating: 0 });
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [userId, userName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) {
      setError('Please choose a star rating.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      if (existing) {
        const response = await contentAPI.updateMyReview(form);
        setExisting(response.data);
      } else {
        await contentAPI.submitReview(form);
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <SEO {...SEO_CONFIG.leaveReview} />
      <section className="bg-secondary text-white py-16 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">{existing ? 'Your Review' : 'Leave a Review'}</h1>
          <p className="text-lg text-slate-300">
            {existing
              ? 'Thanks for reviewing Foskong. You can update your review below.'
              : 'Thank you for choosing Foskong. Tell us how we did — it only takes a minute.'}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 max-w-xl">
          {!user ? null : isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </div>
          ) : submitted ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
              <CheckCircle className="mx-auto mb-4 h-12 w-12 text-green-600" />
              <h2 className="mb-2 text-2xl font-bold text-slate-900">Thank you!</h2>
              <p className="mb-6 text-slate-600">
                {existing
                  ? 'Your review has been updated. It will appear on our website once it has been approved.'
                  : "We've received your review. It will appear on our website once it has been approved."}
              </p>
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="font-semibold text-slate-700 hover:underline"
                >
                  Edit my review
                </button>
                <Link to="/reviews" className="font-semibold text-accent hover:underline">
                  See what other clients say
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 md:p-8">
              {existing && (
                <div className={cn(
                  'flex items-start gap-2 rounded-lg border p-3 text-sm',
                  existing.published ? 'border-green-200 bg-green-50 text-green-800' : 'border-amber-200 bg-amber-50 text-amber-800'
                )}>
                  {existing.published ? <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" /> : <Clock className="mt-0.5 h-4 w-4 flex-shrink-0" />}
                  <span>
                    {existing.published
                      ? 'Your review is live on our website. If you change it, it will be hidden until we approve the update.'
                      : 'Your review is waiting for approval.'}
                  </span>
                </div>
              )}

              <div>
                <span className={labelClass}>Your rating *</span>
                <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={form.rating === star}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      onClick={() => set('rating', star)}
                      className="p-1"
                    >
                      <Star className={cn('h-8 w-8', star <= form.rating ? 'fill-accent text-accent' : 'text-slate-300')} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-name" className={labelClass}>Your name *</label>
                <input
                  id="review-name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.authorName}
                  onChange={(e) => set('authorName', e.target.value)}
                  placeholder="e.g. Sarah M."
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="review-location" className={labelClass}>Suburb</label>
                <input
                  id="review-location"
                  type="text"
                  maxLength={120}
                  value={form.location}
                  onChange={(e) => set('location', e.target.value)}
                  placeholder="e.g. Joondalup"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="review-quote" className={labelClass}>Your review *</label>
                <textarea
                  id="review-quote"
                  required
                  rows={5}
                  maxLength={1000}
                  value={form.quote}
                  onChange={(e) => set('quote', e.target.value)}
                  placeholder="What work did we do, and how did it go?"
                  className={inputClass}
                />
                <p className="mt-1 text-right text-xs text-slate-400">{form.quote.length}/1000</p>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 font-semibold text-white hover:bg-accent/90 disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {existing ? 'Update review' : 'Submit review'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
