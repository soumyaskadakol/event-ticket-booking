import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Search, Ticket, X } from 'lucide-react';
import { api, EventItem } from '../api/client';
import { SeatVisualizer } from '../components/SeatVisualizer';

interface Props {
  onBooked: () => void;
}

export const DashboardPage: React.FC<Props> = ({ onBooked }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getEvents();
      setEvents(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEvents(); }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const hasFilter = name || venue || category || minPrice || maxPrice;
      const data = hasFilter
        ? await api.searchEvents({ name, venue, category, minPrice, maxPrice })
        : await api.getEvents();
      setEvents(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setName(''); setVenue(''); setCategory(''); setMinPrice(''); setMaxPrice('');
    loadEvents();
  };

  const confirmBooking = async () => {
    if (!selectedEvent) return;
    setBookingLoading(true);
    setBookingMsg('');
    try {
      await api.bookTickets(selectedEvent.id, tickets);
      setSelectedEvent(null);
      await loadEvents();
      onBooked();
    } catch (err) {
      setBookingMsg((err as Error).message);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="rounded-2xl bg-slate-900 border border-slate-800 p-4 grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          type="text"
          placeholder="Search event name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
        <input
          type="text"
          placeholder="Venue..."
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <input
          type="number"
          placeholder="Min $"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
        <input
          type="number"
          placeholder="Max $"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-sm font-medium text-white">
            <Search className="w-4 h-4" /> Filter
          </button>
          <button type="button" onClick={resetFilters} className="rounded-lg border border-slate-700 hover:border-slate-500 px-3 py-2 text-sm text-slate-300">
            Reset
          </button>
        </div>
      </form>

      {error && <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-sm text-rose-300">{error}</div>}

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading upcoming events...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-slate-800 text-slate-400">
          No matching events found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const isPast = new Date(ev.dateTime) <= new Date();
            const isSoldOut = ev.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div key={ev.id} className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between hover:border-slate-700 transition">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                      {ev.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{ev.eventCode}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{ev.name}</h3>
                  <div className="space-y-1.5 text-sm text-slate-400 mb-4">
                    <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-500" /> {ev.venue}</p>
                    <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-500" /> {new Date(ev.dateTime).toLocaleString()}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-white">${ev.ticketPrice.toFixed(2)}</p>
                    <p className={`text-xs font-medium ${isSoldOut ? 'text-rose-400' : ev.seatsAvailable <= 10 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {isSoldOut ? 'Sold Out' : `${ev.seatsAvailable} seats left`}
                    </p>
                  </div>
                  <button
                    disabled={disabled}
                    onClick={() => { setSelectedEvent(ev); setTickets(1); setBookingMsg(''); }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-semibold text-white transition"
                  >
                    <Ticket className="w-4 h-4" />
                    {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-indigo-400">{selectedEvent.eventCode}</p>
                <h3 className="text-xl font-bold text-white">{selectedEvent.name}</h3>
                <p className="text-xs text-slate-400">{selectedEvent.venue}</p>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <SeatVisualizer seatsAvailable={selectedEvent.seatsAvailable} selectedTickets={tickets} />

            <div className="flex items-center justify-between bg-slate-950 rounded-xl p-3.5 border border-slate-800">
              <span className="text-sm text-slate-300">Number of Tickets</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
                >-</button>
                <span className="w-6 text-center font-bold text-white">{tickets}</span>
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.min(selectedEvent.seatsAvailable, t + 1))}
                  className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
                >+</button>
              </div>
            </div>

            {bookingMsg && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-2.5 text-xs text-rose-300">{bookingMsg}</div>
            )}

            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-xs text-slate-400">Total Price</p>
                <p className="text-2xl font-bold text-white">${(selectedEvent.ticketPrice * tickets).toFixed(2)}</p>
              </div>
              <button
                onClick={confirmBooking}
                disabled={bookingLoading}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-3 text-sm font-semibold text-white transition"
              >
                {bookingLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
