const API_BASE = 'http://localhost:4000/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event: EventItem;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getEvents: () => request<EventItem[]>('/events'),
  searchEvents: (params: Record<string, string>) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '')).toString();
    return request<EventItem[]>(`/events/search?${qs}`);
  },
  createEvent: (body: Omit<EventItem, 'id'>) =>
    request<EventItem>('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEvent: (id: string, body: Partial<Omit<EventItem, 'id'>>) =>
    request<EventItem>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEvent: (id: string) =>
    request<{ message: string }>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: string, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, { method: 'POST', body: JSON.stringify({ seats }) }),
  bookTickets: (id: string, tickets: number) =>
    request<BookingItem>(`/events/${id}/book`, { method: 'POST', body: JSON.stringify({ tickets }) }),
  getMyBookings: () => request<BookingItem[]>('/bookings/me'),
  cancelBooking: (id: string) =>
    request<BookingItem>(`/bookings/${id}/cancel`, { method: 'POST' }),
};
