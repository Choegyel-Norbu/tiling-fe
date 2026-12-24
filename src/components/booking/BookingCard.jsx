import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'motion/react';
import {
  MapPin, Phone, Clock, FileText, ChevronDown, ExternalLink,
  Edit2, CheckCircle2, XCircle, Hourglass, Image as ImageIcon,
  Star, Hammer, Copy, Check, Maximize2, X, Plus, PhoneCall,
  Calendar, Sparkles
} from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { serviceTitle, useServices } from '../../hooks/useServices';
import { formatAustralianPhone } from '../../utils/phoneValidation';
import { telHref, useSiteSettings } from '../../hooks/useSiteContent';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082/api';

// --- Formatting & Helpers ---

function parseBookingDate(dateValue) {
  if (!dateValue) return null;
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [year, month, day] = dateValue.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  const parsed = new Date(dateValue);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateParts(dateValue) {
  const date = parseBookingDate(dateValue);
  if (!date) {
    return { month: 'TBD', day: '--', weekday: '', year: '', full: 'Date pending' };
  }
  return {
    month: date.toLocaleDateString('en-AU', { month: 'short' }).toUpperCase(),
    day: date.toLocaleDateString('en-AU', { day: '2-digit' }),
    weekday: date.toLocaleDateString('en-AU', { weekday: 'short' }),
    year: String(date.getFullYear()),
    full: date.toLocaleDateString('en-AU', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  };
}

function formatTimeSlot(slot) {
  const normalized = (slot || '').toLowerCase().trim();
  if (normalized === 'morning') return 'Morning (8am – 12pm)';
  if (normalized === 'afternoon') return 'Afternoon (12pm – 4pm)';
  if (normalized === 'flexible') return 'Flexible hours';
  return slot ? slot.charAt(0).toUpperCase() + slot.slice(1) : 'Not specified';
}

function formatJobSize(size) {
  const normalized = (size || '').toLowerCase().trim();
  if (normalized === 'small') return 'Small (e.g. repair / splashback)';
  if (normalized === 'medium') return 'Medium (e.g. single room)';
  if (normalized === 'large') return 'Large (e.g. multi-area / full home)';
  return size ? size.charAt(0).toUpperCase() + size.slice(1) : 'Not specified';
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileUrl(file) {
  if (file.url?.startsWith('http')) return file.url;
  if (file.url?.startsWith('/')) return `${API_BASE_URL}${file.url}`;
  return `${API_BASE_URL}/files/${file.id}`;
}

const STATUS_CONFIG = {
  pending: {
    label: 'Pending Review',
    shortLabel: 'Pending',
    icon: Hourglass,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/90',
    dotClass: 'bg-amber-500',
    railClass: 'bg-amber-400',
    dateTileClass: 'bg-amber-50/70 border-amber-200/70 text-amber-950',
    dateMonthClass: 'text-amber-700',
    guidance:
      'Your request is in our queue. You can update the preferred date, project notes, or site photos any time before we confirm.',
  },
  confirmed: {
    label: 'Confirmed',
    shortLabel: 'Confirmed',
    icon: CheckCircle2,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    dotClass: 'bg-emerald-500',
    railClass: 'bg-emerald-500',
    dateTileClass: 'bg-emerald-50/70 border-emerald-200/70 text-emerald-950',
    dateMonthClass: 'text-emerald-700',
    guidance:
      'Your booking is scheduled. If you need to adjust the time or access instructions, please call our team directly.',
  },
  completed: {
    label: 'Completed',
    shortLabel: 'Completed',
    icon: CheckCircle2,
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200/90',
    dotClass: 'bg-sky-600',
    railClass: 'bg-sky-500',
    dateTileClass: 'bg-slate-100/90 border-slate-200 text-slate-800',
    dateMonthClass: 'text-slate-500',
    guidance:
      'This job has been completed. Thank you for trusting Foskong Tiling and Construction with your home.',
  },
  cancelled: {
    label: 'Cancelled',
    shortLabel: 'Cancelled',
    icon: XCircle,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dotClass: 'bg-rose-500',
    railClass: 'bg-rose-400',
    dateTileClass: 'bg-stone-100 border-stone-200 text-stone-500',
    dateMonthClass: 'text-stone-400',
    guidance:
      'This booking was cancelled. Whenever you are ready, you can submit a new inspection request below.',
  },
};

function getStatusConfig(status) {
  const key = (status || 'pending').toLowerCase();
  return STATUS_CONFIG[key] || STATUS_CONFIG.pending;
}

// --- Subcomponents ---

function StatusBadge({ status }) {
  const style = getStatusConfig(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        style.badgeClass
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dotClass)} />
      {style.label}
    </span>
  );
}

function ProgressTracker({ status, phone }) {
  const normalized = (status || 'pending').toLowerCase();

  if (normalized === 'cancelled') {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-rose-50/70 border border-rose-200/80 px-4 py-3">
        <div className="flex items-start gap-2.5">
          <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-rose-900 leading-relaxed">
            {STATUS_CONFIG.cancelled.guidance}
          </p>
        </div>
        <Link
          to="/booking"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 hover:text-rose-950 underline underline-offset-4 shrink-0"
        >
          Book again
        </Link>
      </div>
    );
  }

  const steps = [
    { key: 'pending', label: 'Request Sent' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'completed', label: 'Completed' },
  ];

  const activeIndex = normalized === 'completed' ? 2 : normalized === 'confirmed' ? 1 : 0;
  const cfg = getStatusConfig(normalized);

  return (
    <div className="rounded-xl bg-white border border-stone-200/90 p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        {steps.map((step, idx) => {
          const isReached = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          return (
            <React.Fragment key={step.key}>
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors',
                    isReached
                      ? isCurrent
                        ? 'bg-primary text-white ring-4 ring-slate-100'
                        : 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-400 border border-stone-200'
                  )}
                >
                  {idx < activeIndex ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium truncate',
                    isReached ? 'text-slate-900' : 'text-slate-400'
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-px mx-1 sm:mx-2 bg-stone-200 overflow-hidden">
                  <div
                    className={cn(
                      'h-full transition-all duration-300',
                      idx < activeIndex ? 'w-full bg-emerald-500' : 'w-0'
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-stone-100 text-xs text-slate-600">
        <p className="leading-relaxed">{cfg.guidance}</p>
        {normalized === 'confirmed' && phone && (
          <a
            href={telHref(phone)}
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-accent shrink-0 transition-colors"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {phone}
          </a>
        )}
      </div>
    </div>
  );
}

function ImageLightbox({ file, onClose }) {
  useEffect(() => {
    if (!file) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [file, onClose]);

  const url = file ? getFileUrl(file) : '';

  return (
    <AnimatePresence>
      {file && (
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
              <p className="text-sm font-medium truncate pr-4">{file.originalFilename}</p>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open original
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close image preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="bg-black/40 flex items-center justify-center max-h-[75vh] overflow-hidden p-2">
              <img
                src={url}
                alt={file.originalFilename}
                className="max-h-[72vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
}

function FileThumbnail({ file, onPreview }) {
  const [error, setError] = useState(false);
  const url = getFileUrl(file);
  const isImage = file.mimeType?.startsWith('image/');

  if (isImage) {
    return (
      <button
        type="button"
        onClick={() => onPreview(file)}
        className="group relative aspect-square bg-stone-100 rounded-xl overflow-hidden border border-stone-200 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent"
      >
        {!error ? (
          <img
            src={url}
            alt={file.originalFilename}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-medium shadow-sm">
            <Maximize2 className="h-3 w-3" />
            View
          </span>
        </div>
      </button>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 bg-white hover:border-accent/50 hover:bg-amber-50/30 transition-colors group"
    >
      <div className="bg-stone-100 p-2 rounded-lg group-hover:bg-white transition-colors shrink-0">
        <FileText className="h-4 w-4 text-slate-600 group-hover:text-accent" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-900 truncate">{file.originalFilename}</p>
        <p className="text-[11px] text-slate-500">{formatFileSize(file.fileSize)}</p>
      </div>
      <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-accent shrink-0" />
    </a>
  );
}

// --- Main Component ---

export function BookingCard({ booking, isExpanded, onToggle, onEdit, onRate }) {
  const services = useServices();
  const { phone } = useSiteSettings();
  const cardRef = useRef(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const service = services.find((s) => s.id === booking.serviceId);
  const ServiceIcon = service?.icon || Hammer;
  const displayTitle = service?.title || serviceTitle(services, booking.serviceId) || 'Tiling Service';

  const dateParts = formatDateParts(booking.preferredDate);
  const statusKey = (booking.status || 'pending').toLowerCase();
  const statusStyle = getStatusConfig(statusKey);

  const canEdit = Boolean(onEdit) && statusKey === 'pending';
  const canRate = Boolean(onRate) && statusKey === 'completed';
  const hasRating = Boolean(booking.rating && booking.rating > 0);
  const attachmentCount = booking.files?.length || 0;

  useEffect(() => {
    if (isExpanded && cardRef.current) {
      const timeoutId = setTimeout(() => {
        cardRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest',
        });
      }, 100);
      return () => clearTimeout(timeoutId);
    }
    return undefined;
  }, [isExpanded]);

  const handleCopyRef = (e) => {
    e.stopPropagation();
    if (!booking.bookingRef) return;
    navigator.clipboard?.writeText(booking.bookingRef).then(() => {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 1800);
    }).catch(() => {});
  };

  return (
    <>
      <Motion.article
        ref={cardRef}
        layout="position"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          'relative bg-white rounded-2xl border transition-all duration-200 overflow-hidden',
          isExpanded
            ? 'border-slate-300 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.12)]'
            : 'border-stone-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-stone-300 hover:shadow-[0_6px_20px_-8px_rgba(15,23,42,0.09)]'
        )}
      >
        {/* Subtle left status hairline */}
        <span
          aria-hidden="true"
          className={cn('absolute left-0 top-0 bottom-0 w-1', statusStyle.railClass)}
        />

        {/* Summary Row */}
        <div
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={onToggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggle();
            }
          }}
          className="p-4 sm:p-5 pl-5 sm:pl-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Left: Calendar Tile + Service Identity */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              {/* Architectural Date Tile */}
              <div
                className={cn(
                  'w-14 h-14 rounded-xl border flex flex-col items-center justify-center shrink-0 select-none',
                  statusStyle.dateTileClass
                )}
              >
                <span className={cn('text-[10px] font-bold tracking-wider leading-none', statusStyle.dateMonthClass)}>
                  {dateParts.month}
                </span>
                <span className="text-xl font-bold leading-tight tabular-nums mt-0.5">
                  {dateParts.day}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-md bg-stone-100 text-slate-700 shrink-0">
                    <ServiceIcon className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-base sm:text-[17px] font-bold text-slate-900 truncate">
                    {displayTitle}
                  </h3>
                  <StatusBadge status={booking.status} />
                </div>

                {/* Metadata line */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    title="Copy booking reference"
                    className="inline-flex items-center gap-1 font-mono text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span>{booking.bookingRef}</span>
                    {copiedRef ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Copy className="h-3 w-3 opacity-50" />
                    )}
                  </button>
                  <span className="text-stone-300" aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {dateParts.full}
                  </span>
                  {booking.suburb && (
                    <>
                      <span className="text-stone-300" aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {booking.suburb}{booking.postcode ? `, ${booking.postcode}` : ''}
                        </span>
                      </span>
                    </>
                  )}
                  {attachmentCount > 0 && (
                    <>
                      <span className="text-stone-300 hidden sm:inline" aria-hidden="true">•</span>
                      <span className="hidden sm:inline-flex items-center gap-1 text-slate-500">
                        <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
                        {attachmentCount} {attachmentCount === 1 ? 'file' : 'files'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Aligned Contextual Actions + Chevron */}
            <div className="flex items-center justify-between md:justify-end gap-2 pl-[4.5rem] md:pl-0 shrink-0">
              <div className="flex items-center gap-2">
                {canEdit && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs font-medium border-stone-200 text-slate-700 hover:text-slate-900 hover:border-stone-300 hover:bg-stone-50 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(booking);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                    Edit Details
                  </Button>
                )}

                {canRate && !hasRating && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs font-medium border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100/80 hover:border-amber-300 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRate(booking);
                    }}
                  >
                    <Star className="h-3.5 w-3.5 mr-1.5 text-amber-500 fill-amber-400" />
                    Rate Job
                  </Button>
                )}

                {canRate && hasRating && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRate(booking);
                    }}
                    title="Click to edit your rating"
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-stone-100 hover:bg-stone-200/70 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                    <span>{booking.rating}/10</span>
                  </button>
                )}
              </div>

              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200',
                  isExpanded
                    ? 'bg-slate-900 text-white rotate-180'
                    : 'bg-stone-100 text-slate-500 hover:bg-stone-200/70'
                )}
              >
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Dossier */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <Motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-stone-100 bg-[#FAF9F6] space-y-5">
                {/* Booking Lifecycle Stepper */}
                <ProgressTracker status={booking.status} phone={phone} />

                <div className="grid md:grid-cols-12 gap-6">
                  {/* Left Column: Specifications & Notes */}
                  <div className="md:col-span-7 space-y-5">
                    <div>
                      <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                        Job Specifications
                      </h4>
                      <dl className="bg-white rounded-xl border border-stone-200/90 divide-y divide-stone-100 overflow-hidden">
                        <div className="grid grid-cols-3 px-4 py-2.5 text-sm">
                          <dt className="text-slate-500">Preferred Date</dt>
                          <dd className="col-span-2 font-medium text-slate-900">{dateParts.full}</dd>
                        </div>
                        <div className="grid grid-cols-3 px-4 py-2.5 text-sm">
                          <dt className="text-slate-500">Time Window</dt>
                          <dd className="col-span-2 font-medium text-slate-900">{formatTimeSlot(booking.timeSlot)}</dd>
                        </div>
                        <div className="grid grid-cols-3 px-4 py-2.5 text-sm">
                          <dt className="text-slate-500">Job Scope</dt>
                          <dd className="col-span-2 font-medium text-slate-900">{formatJobSize(booking.jobSize)}</dd>
                        </div>
                        <div className="grid grid-cols-3 px-4 py-2.5 text-sm">
                          <dt className="text-slate-500">Location</dt>
                          <dd className="col-span-2 font-medium text-slate-900">
                            {booking.suburb}
                            {booking.postcode ? `, WA ${booking.postcode}` : ''}
                          </dd>
                        </div>
                        <div className="grid grid-cols-3 px-4 py-2.5 text-sm">
                          <dt className="text-slate-500">Contact Phone</dt>
                          <dd className="col-span-2 font-medium text-slate-900 inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {formatAustralianPhone(booking.customerPhone)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {booking.description && (
                      <div>
                        <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                          Project Notes
                        </h4>
                        <div className="bg-white rounded-xl border border-stone-200/90 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {booking.description}
                        </div>
                      </div>
                    )}

                    {/* Completed Rating Card */}
                    {canRate && (
                      <div>
                        <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                          Your Feedback
                        </h4>
                        {hasRating ? (
                          <div className="bg-white rounded-xl border border-stone-200/90 p-4">
                            <div className="flex items-center justify-between gap-3 mb-2">
                              <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-sm">
                                  <Star className="h-4 w-4 text-amber-500 fill-amber-400" />
                                  {booking.rating} / 10
                                </span>
                                <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                                  {[...Array(10)].map((_, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'h-1.5 w-3 rounded-full',
                                        i < booking.rating ? 'bg-amber-400' : 'bg-stone-200'
                                      )}
                                    />
                                  ))}
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRate(booking);
                                }}
                              >
                                <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                                Edit Rating
                              </Button>
                            </div>
                            {booking.ratingComment && (
                              <p className="text-sm text-slate-600 italic mt-2 pl-3 border-l-2 border-amber-300">
                                “{booking.ratingComment}”
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="bg-white rounded-xl border border-amber-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                                <Sparkles className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-900">How did our team do?</p>
                                <p className="text-xs text-slate-500">Rate your experience in under 30 seconds.</p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              className="bg-accent text-white hover:bg-yellow-600 shrink-0 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRate(booking);
                              }}
                            >
                              <Star className="h-3.5 w-3.5 mr-1.5" />
                              Rate Job
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Site Photos & Documents */}
                  <div className="md:col-span-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Site Photos &amp; Files {attachmentCount > 0 && `(${attachmentCount})`}
                      </h4>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(booking);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-yellow-700 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Manage files
                        </button>
                      )}
                    </div>

                    {attachmentCount > 0 ? (
                      <div className="space-y-2.5">
                        {booking.files.some((f) => f.mimeType?.startsWith('image/')) && (
                          <div className="grid grid-cols-3 gap-2.5">
                            {booking.files
                              .filter((f) => f.mimeType?.startsWith('image/'))
                              .map((file, i) => (
                                <FileThumbnail
                                  key={file.id || i}
                                  file={file}
                                  onPreview={setPreviewFile}
                                />
                              ))}
                          </div>
                        )}
                        {booking.files.some((f) => !f.mimeType?.startsWith('image/')) && (
                          <div className="space-y-2">
                            {booking.files
                              .filter((f) => !f.mimeType?.startsWith('image/'))
                              .map((file, i) => (
                                <FileThumbnail
                                  key={file.id || i}
                                  file={file}
                                  onPreview={setPreviewFile}
                                />
                              ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-stone-300 rounded-xl bg-white/70">
                        <ImageIcon className="h-7 w-7 text-stone-300 mb-2" />
                        <p className="text-xs font-medium text-slate-600">No photos or plans attached</p>
                        {canEdit ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(booking);
                            }}
                            className="mt-2 text-xs font-semibold text-accent hover:text-yellow-700 cursor-pointer"
                          >
                            Upload site photos
                          </button>
                        ) : (
                          <p className="text-[11px] text-slate-400 mt-0.5">Optional project reference files</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Metadata */}
                <div className="pt-3 border-t border-stone-200/80 flex flex-wrap justify-between items-center gap-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    Submitted{' '}
                    {booking.createdAt
                      ? new Date(booking.createdAt).toLocaleDateString('en-AU', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </span>
                  <span className="font-mono">Ref {booking.bookingRef}</span>
                </div>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </Motion.article>

      <ImageLightbox file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
