'use client';

import { useEffect, useState } from 'react';
import { apiFetch, isLoggedIn } from '@/lib/api';

interface Booking {
  booking_id: number;
  machinery_name: string;
  start_datetime: string;
  end_datetime: string;
  status: string;
  total_cost: string | null;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const statusStyle = (status: string) => {
  switch (status) {
    case 'Approved':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Ongoing':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Completed':
      return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200'; // Pending
  }
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBookings() {
      if (!isLoggedIn()) {
        setError('Please sign in to view your bookings.');
        setLoading(false);
        return;
      }
      try {
        const res = await apiFetch('/api/bookings/');
        if (!res.ok) throw new Error('Failed to load bookings');
        const data = await res.json();
        setBookings(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-[var(--color-steel)]">Loading your bookings...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-4">
      <div className="border-b border-[var(--color-steel)]/20 pb-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
          My Bookings
        </h1>
        <p className="text-sm text-[var(--color-steel)] mt-1">
          Track your machinery rental requests and approval status.
        </p>
      </div>

      {error ? (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-sm">
          ℹ️ {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-neutral-300 rounded-2xl bg-white space-y-3">
          <p className="text-neutral-600 font-medium">No booking requests submitted yet.</p>
          <a
            href="/"
            className="inline-block text-xs font-bold uppercase tracking-wider px-4 py-2 rounded transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--color-yellow)', color: '#111' }}
          >
            Browse Machinery
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <div
              key={b.booking_id}
              className="p-5 border border-neutral-200 rounded-2xl bg-white shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-neutral-900">
                    {b.machinery_name}
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">Booking ID: #{b.booking_id}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${statusStyle(b.status)}`}
                >
                  {b.status}
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-100 grid grid-cols-2 gap-2 text-xs text-neutral-700">
                <div>
                  <span className="block text-neutral-500 font-medium">Start</span>
                  <span className="font-semibold text-neutral-900">{formatDate(b.start_datetime)}</span>
                </div>
                <div>
                  <span className="block text-neutral-500 font-medium">End</span>
                  <span className="font-semibold text-neutral-900">{formatDate(b.end_datetime)}</span>
                </div>
              </div>

              {b.total_cost && (
                <p className="text-sm font-semibold text-neutral-900">Total: Rs {b.total_cost}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}