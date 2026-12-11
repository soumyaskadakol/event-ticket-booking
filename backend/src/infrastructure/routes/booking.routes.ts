import { Router } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.middleware';
import { cancelBooking, getUserBookings } from '../../application/booking.service';

export const bookingRouter = Router();

bookingRouter.use(requireAuth);

bookingRouter.get('/me', async (req: AuthenticatedRequest, res, next) => {
  try {
    const bookings = await getUserBookings(req.user!.id);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

bookingRouter.post('/:id/cancel', async (req: AuthenticatedRequest, res, next) => {
  try {
    const booking = await cancelBooking(req.user!.id, String(req.params.id));
    res.json(booking);
  } catch (err) {
    next(err);
  }
});
