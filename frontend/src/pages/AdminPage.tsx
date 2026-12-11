import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import { api, EventItem } from '../api/client';

export const AdminPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatAdd, setSeatAdd] = useState<Record<string, number>>({});

  const [form, setForm] = useState({
    eventCode: '',
    name: '',
    venue: '',
    category: 'concert',
    dateTime: '',
    ticketPrice: '50',
    seatsAvailable: '100',
  });

  const load = async () => {
    try {
      setEvents(await api.getEvents());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        eventCode: form.eventCode,
        name: form.name,
        venue: form.venue,
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };
      if (editingId) {
        await api.updateEvent(editingId, payload);
        setEditingId(null);
      } else {
        await api.createEvent(payload);
      }
      setForm({ eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', ticketPrice: '50', seatsAvailable: '100' });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const startEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      dateTime: new Date(ev.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(ev.ticketPrice),
      seatsAvailable: String(ev.seatsAvailable),
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteEvent(id);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleAddSeats = async (id: string) => {
    const seats = seatAdd[id] || 10;
    try {
      await api.addSeats(id, seats);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">{editingId ? 'Update Event' : 'Create New Event'}</h2>
        {error && <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-sm text-rose-300">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required placeholder="Event Code (e.g. EVT-101)" value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          <input required placeholder="Event Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          <input required placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white">
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <input required type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          <div className="grid grid-cols-2 gap-2">
            <input required type="number" step="0.01" placeholder="Price" value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
            <input required type="number" placeholder="Seats" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })} className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white">
            <Plus className="w-4 h-4" /> {editingId ? 'Save Changes' : 'Add Event'}
          </button>
          {editingId && (
            <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300">
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="divide-y divide-slate-800">
          {events.map((ev) => (
            <div key={ev.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-indigo-400">{ev.eventCode}</p>
                <p className="font-semibold text-white">{ev.name}</p>
                <p className="text-xs text-slate-400">{ev.venue} ? ${ev.ticketPrice} ? {ev.seatsAvailable} seats left</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={seatAdd[ev.id] ?? 10}
                  onChange={(e) => setSeatAdd({ ...seatAdd, [ev.id]: Number(e.target.value) })}
                  className="w-20 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                />
                <button onClick={() => handleAddSeats(ev.id)} className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30">
                  + Add Seats
                </button>
                <button onClick={() => startEdit(ev)} className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(ev.id)} className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
