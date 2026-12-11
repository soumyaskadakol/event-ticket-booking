import { Router, Request } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin, AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  createEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from '../../application/event.service';
import { addSeatsToEvent, bookTickets } from '../../application/booking.service';

export const eventRouter = Router();

eventRouter.use(requireAuth);

const createEventSchema = z.object({
  eventCode: z.string().min(1, 'Event code is required'),
  name: z.string().min(1, 'Name is required'),
  venue: z.string().min(1, 'Venue is required'),
  category: z.string().min(1, 'Category is required'),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().nonnegative(),
  seatsAvailable: z.coerce.number().int().nonnegative(),
});

const updateEventSchema = createEventSchema.partial();

eventRouter.get('/', async (_req, res, next) => {
  try {
    const events = await listUpcomingEvents();
    res.json(events);
  } catch (err) {
    next(err);
  }
});

eventRouter.get('/search', async (req: Request, res, next) => {
  try {
    const { name, venue, category, fromDate, toDate, minPrice, maxPrice } = req.query;
    const events = await searchEvents({
      name: typeof name === 'string' && name ? name : undefined,
      venue: typeof venue === 'string' && venue ? venue : undefined,
      category: typeof category === 'string' && category ? category : undefined,
      fromDate: typeof fromDate === 'string' && fromDate ? fromDate : undefined,
      toDate: typeof toDate === 'string' && toDate ? toDate : undefined,
      minPrice: minPrice !== undefined && minPrice !== '' ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : undefined,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

eventRouter.post('/', requireAdmin, async (req, res, next) => {
  try {
    const data = createEventSchema.parse(req.body);
    const event = await createEvent(data);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

eventRouter.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const data = updateEventSchema.parse(req.body);
    const event = await updateEvent(String(req.params.id), data);
    res.json(event);
  } catch (err) {
    next(err);
  }
});

eventRouter.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await deleteEvent(String(req.params.id));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

eventRouter.post('/:id/book', async (req: AuthenticatedRequest, res, next) => {
  try {
    const booking = await bookTickets(req.user!.id, String(req.params.id), req.body?.tickets);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});

eventRouter.post('/:id/add-seats', requireAdmin, async (req, res, next) => {
  try {
    const event = await addSeatsToEvent(String(req.params.id), req.body?.seats);
    res.json(event);
  } catch (err) {
    next(err);
  }
});
