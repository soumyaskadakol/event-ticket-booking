import express from 'express';
import cors from 'cors';
import { authRouter } from './infrastructure/routes/auth.routes';
import { eventRouter } from './infrastructure/routes/event.routes';
import { bookingRouter } from './infrastructure/routes/booking.routes';
import { errorMiddleware } from './infrastructure/middleware/error.middleware';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);
app.use('/api/bookings', bookingRouter);

app.use(errorMiddleware);
