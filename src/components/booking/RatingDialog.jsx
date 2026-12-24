import React, { useEffect, useState } from 'react';
import { Star, Loader2, AlertCircle, Send } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { ratingAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';

function getRatingSentiment(score) {
  if (!score) return 'Select a score from 1 to 10';
  if (score <= 3) return 'Needs improvement';
  if (score <= 6) return 'Fair experience';
  if (score <= 8) return 'Great workmanship';
  return 'Outstanding service!';
}

export function RatingDialog({ booking, isOpen, onClose, onRatingSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useToast();
  const isEditing = Boolean(booking?.ratingId);

  useEffect(() => {
    if (isOpen) {
      setRating(booking?.rating ?? 0);
      setComment(booking?.ratingComment ?? '');
      setHoveredRating(0);
      setError(null);
    }
  }, [isOpen, booking?.id, booking?.rating, booking?.ratingComment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (rating < 1 || rating > 10) {
      setError('Rating must be between 1 and 10');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = isEditing
        ? await ratingAPI.updateRating(booking.ratingId, rating, comment)
        : await ratingAPI.submitRating(booking.id, rating, comment);

      if (response.success) {
        showToast(isEditing ? 'Your rating has been updated' : 'Thank you for your rating!', 'success', 3000);
        onRatingSuccess?.();
        onClose();
        setRating(0);
        setComment('');
        setHoveredRating(0);
      } else {
        throw new Error(response.error?.message || 'Failed to submit rating');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setRating(0);
      setComment('');
      setHoveredRating(0);
      setError(null);
      onClose();
    }
  };

  const activeScore = hoveredRating || rating;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title={`${isEditing ? 'Update Your Rating' : 'Rate Your Experience'} · ${booking?.bookingRef || ''}`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-3 text-sm">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="text-rose-700">{error}</p>
          </div>
        )}

        {/* Rating Selection */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-slate-900">
              How would you rate our work? <span className="text-rose-500">*</span>
            </label>
            {activeScore > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 tabular-nums">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                {activeScore}/10
              </span>
            )}
          </div>

          <div
            className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
            onMouseLeave={() => setHoveredRating(0)}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => {
              const isFilled = activeScore >= value;
              const isSelected = rating === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  disabled={isSubmitting}
                  aria-label={`Rate ${value} out of 10`}
                  className={cn(
                    'h-10 rounded-lg border text-sm font-semibold tabular-nums transition-all cursor-pointer',
                    isFilled
                      ? isSelected
                        ? 'bg-accent border-accent text-white shadow-sm'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-stone-50 border-stone-200 text-slate-600 hover:border-stone-300 hover:bg-stone-100',
                    isSubmitting && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{getRatingSentiment(activeScore)}</span>
            <span className="hidden sm:inline">1 = Poor · 10 = Excellent</span>
          </div>
        </div>

        {/* Comment Section */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-900">
            Share a quick note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            maxLength={500}
            disabled={isSubmitting}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            placeholder="Tell us what went well or how we could improve..."
          />
          <p className="text-[11px] text-slate-400 text-right tabular-nums">
            {comment.length}/500
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-4 border-t border-stone-100">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={isSubmitting}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || rating === 0}
            className="bg-accent text-white hover:bg-yellow-600 min-w-[140px] cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {isEditing ? 'Update Rating' : 'Submit Rating'}
              </>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
