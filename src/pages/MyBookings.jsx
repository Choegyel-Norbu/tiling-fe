import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle, Calendar, Plus, Phone, Search, RefreshCw,
  ArrowRight, X
} from 'lucide-react';
import { BookingCard } from '../components/booking/BookingCard';
import { UpdateBookingDialog } from '../components/booking/UpdateBookingDialog';
import { RatingDialog } from '../components/booking/RatingDialog';
import { Button } from '../components/ui/Button';
import { bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useServices, serviceTitle } from '../hooks/useServices';
import { telHref, useSiteSettings } from '../hooks/useSiteContent';
import { cn } from '../utils/cn';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

function BookingSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading your bookings">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="bg-white rounded-2xl border border-stone-200/90 p-5 flex items-center justify-between gap-4 animate-pulse"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="w-14 h-14 rounded-xl bg-stone-200/80 shrink-0" />
            <div className="space-y-2.5 flex-1 max-w-md">
              <div className="flex items-center gap-3">
                <div className="h-5 w-36 bg-stone-200/80 rounded-md" />
                <div className="h-5 w-20 bg-stone-100 rounded-full" />
              </div>
              <div className="h-3.5 w-56 bg-stone-100 rounded-md" />
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-stone-100 shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function MyBookings() {
  const { user } = useAuth();
  const { phone } = useSiteSettings();
  const services = useServices();

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Interactions & filtering
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [ratingBooking, setRatingBooking] = useState(null);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await bookingAPI.getMyBookings();
      if (response.success && response.data) {
        setBookings(response.data.content || []);
      } else {
        throw new Error(response.error?.message || 'Failed to fetch bookings');
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError(err.message || 'Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleToggle = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const statusCounts = useMemo(() => {
    const counts = { all: bookings.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    bookings.forEach((b) => {
      const key = (b.status || 'pending').toLowerCase();
      if (key in counts) counts[key] += 1;
    });
    return counts;
  }, [bookings]);

  const visibleFilters = useMemo(() => {
    return STATUS_FILTERS.filter(
      (f) => f.key !== 'cancelled' || statusCounts.cancelled > 0
    );
  }, [statusCounts.cancelled]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const status = (b.status || 'pending').toLowerCase();
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      const title = serviceTitle(services, b.serviceId).toLowerCase();
      return (
        (b.bookingRef || '').toLowerCase().includes(q) ||
        (b.suburb || '').toLowerCase().includes(q) ||
        (b.postcode || '').toLowerCase().includes(q) ||
        title.includes(q)
      );
    });
  }, [bookings, statusFilter, searchQuery, services]);

  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <div className="bg-[#F7F6F3] min-h-screen pb-20">
      {/* Editorial Header Band */}
      <header className="bg-white border-b border-stone-200/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent mb-2">
                {firstName ? `Welcome back, ${firstName}` : 'Client Portal'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                My Bookings
              </h1>
              <p className="text-sm text-slate-600 mt-1.5 max-w-xl leading-relaxed">
                Track inspection requests, review scheduled dates, and manage your project details.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={telHref(phone)}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-stone-200 bg-white text-sm font-medium text-slate-700 hover:bg-stone-50 hover:text-slate-900 transition-colors"
              >
                <Phone className="h-4 w-4 text-accent" />
                <span>{phone}</span>
              </a>
            </div>
          </div>

          {/* Filter Tabs & Optional Search */}
          {!isLoading && bookings.length > 0 && (
            <div className="mt-8 pt-5 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                role="tablist"
                aria-label="Filter bookings by status"
              >
                {visibleFilters.map((filter) => {
                  const active = statusFilter === filter.key;
                  const count = statusCounts[filter.key];
                  return (
                    <button
                      key={filter.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(filter.key)}
                      className={cn(
                        'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer',
                        active
                          ? 'bg-primary text-white shadow-sm'
                          : 'bg-stone-100/90 text-slate-600 hover:bg-stone-200/70 hover:text-slate-900'
                      )}
                    >
                      <span>{filter.label}</span>
                      <span
                        className={cn(
                          'inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums',
                          active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {bookings.length >= 3 && (
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ref, service, suburb..."
                    aria-label="Search bookings"
                    className="w-full h-9 pl-9 pr-8 rounded-lg border border-stone-200 bg-stone-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Loading Skeleton */}
        {isLoading && <BookingSkeleton />}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-white rounded-2xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Unable to load your bookings</h2>
                <p className="text-sm text-slate-600 mt-0.5">{error}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={fetchBookings}
              className="border-rose-200 text-rose-700 hover:bg-rose-50 shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State (No Bookings Yet) */}
        {!isLoading && !error && bookings.length === 0 && (
          <div className="bg-white rounded-2xl border border-stone-200/90 px-6 py-16 text-center shadow-sm">
            <div className="w-14 h-14 bg-amber-50 border border-amber-200/70 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Calendar className="h-7 w-7 text-accent" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">No bookings yet</h2>
            <p className="text-sm text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
              Ready to plan your tiling, waterproofing, or renovation project? Request a free on-site inspection and quote across Perth.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/booking">
                <Button className="bg-accent text-white hover:bg-yellow-600 px-6 h-10 cursor-pointer">
                  Book a Free Inspection
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" className="border-stone-200 text-slate-700 hover:bg-stone-50 px-5 h-10 cursor-pointer">
                  Browse Services
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Filtered Empty State */}
        {!isLoading && !error && bookings.length > 0 && filteredBookings.length === 0 && (
          <div className="bg-white rounded-2xl border border-stone-200/90 px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900 mb-1">
              No matching bookings
            </p>
            <p className="text-sm text-slate-500 mb-5">
              {searchQuery
                ? `No bookings match "${searchQuery}" under the selected filter.`
                : `You don't have any ${statusFilter} bookings right now.`}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="border-stone-200 text-slate-700 hover:bg-stone-50 cursor-pointer"
            >
              Show all bookings
            </Button>
          </div>
        )}

        {/* Bookings List */}
        {!isLoading && !error && filteredBookings.length > 0 && (
          <div className="space-y-3.5">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                isExpanded={expandedId === booking.id}
                onToggle={() => handleToggle(booking.id)}
                onEdit={setEditingBooking}
                onRate={setRatingBooking}
              />
            ))}
          </div>
        )}

        {/* Subtle Support Footer Bar */}
        {!isLoading && bookings.length > 0 && (
          <div className="mt-8 rounded-2xl border border-stone-200/80 bg-white/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <p className="text-slate-600">
              Need to reschedule a confirmed job or update site access details?
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <a
                href={telHref(phone)}
                className="font-semibold text-slate-900 hover:text-accent transition-colors inline-flex items-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-accent" />
                Call {phone}
              </a>
              <span className="text-stone-300" aria-hidden="true">|</span>
              <Link
                to="/contact"
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Contact page
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <UpdateBookingDialog
        booking={editingBooking}
        isOpen={!!editingBooking}
        onClose={() => setEditingBooking(null)}
        onUpdateSuccess={fetchBookings}
      />

      {/* Rating Dialog */}
      <RatingDialog
        booking={ratingBooking}
        isOpen={!!ratingBooking}
        onClose={() => setRatingBooking(null)}
        onRatingSuccess={fetchBookings}
      />
    </div>
  );
}
