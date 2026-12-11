import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, QrCode, XCircle } from 'lucide-react';
import { api, BookingItem } from '../api/client';

export const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id: string) => {
    try {
      await api.cancelBooking(id);
      await loadBookings();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div className="text-center py-16 text-slate-400">Loading your passes...</div>;

  return (
    <div className="space-y-4">
      {error && <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-sm text-rose-300">{error}</div>}

      {bookings.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-slate-800 text-slate-400">
          You have no bookings yet. Explore events to grab your first pass!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {bookings.map((b) => {
            const isCancelled = b.status === 'cancelled';
            const eventStarted = new Date(b.event.dateTime) <= new Date();
            const canCancel = !isCancelled && !eventStarted;

            return (
              <div
                key={b.id}
                className={`relative rounded-2xl border overflow-hidden flex flex-col sm:flex-row ${
                  isCancelled ? 'bg-slate-900/50 border-slate-800 opacity-75' : 'bg-slate-900 border-slate-700'
                }`}
              >
                <div className="flex-1 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-400">{b.event.eventCode}</span>
                    <span className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      isCancelled ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{b.event.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {b.event.venue}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(b.event.dateTime).toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 pt-1">Booked on {new Date(b.bookedAt).toLocaleString()}</p>
                </div>

                <div className="sm:w-48 border-t sm:border-t-0 sm:border-l border-dashed border-slate-700 bg-slate-950/60 p-5 flex flex-col items-center justify-between text-center gap-3">
                  <QrCode className="w-10 h-10 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-400">{b.tickets} {b.tickets === 1 ? 'Ticket' : 'Tickets'}</p>
                    <p className="text-xl font-bold text-white">${b.totalPrice.toFixed(2)}</p>
                  </div>
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 transition"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
