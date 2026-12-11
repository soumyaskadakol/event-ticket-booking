import React, { useState } from 'react';
import { LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { User } from './api/client';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { AdminPage } from './pages/AdminPage';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [tab, setTab] = useState<'events' | 'bookings' | 'admin'>('events');

  const handleAuth = (token: string, loggedUser: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedUser));
    setUser(loggedUser);
    setTab('events');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-bold text-lg text-white">
            <Ticket className="w-5 h-5 text-indigo-400" /> EventPass
          </div>

          <nav className="flex items-center gap-1.5">
            <button
              onClick={() => setTab('events')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${tab === 'events' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Events
            </button>
            <button
              onClick={() => setTab('bookings')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${tab === 'bookings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              My Bookings
            </button>
            {user.role === 'ADMIN' && (
              <button
                onClick={() => setTab('admin')}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${tab === 'admin' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:bg-amber-500/10'}`}
              >
                <ShieldCheck className="w-4 h-4" /> Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-400">{user.name} ({user.role})</span>
            <button onClick={logout} className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white border border-slate-700 rounded-lg px-2.5 py-1.5">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {tab === 'events' && <DashboardPage onBooked={() => setTab('bookings')} />}
        {tab === 'bookings' && <MyBookingsPage />}
        {tab === 'admin' && user.role === 'ADMIN' && <AdminPage />}
      </main>
    </div>
  );
};
