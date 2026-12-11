import { prisma } from '../infrastructure/prisma';
import { calculateTotalPrice, validateBookingRequest } from '../domain/booking.rules';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../domain/errors';

export async function bookTickets(userId: string, eventId: string, tickets: number) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new BadRequestError('Tickets must be a whole number of at least 1');
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new NotFoundError('Event not found');
  }

  try {
    validateBookingRequest(tickets, event.seatsAvailable, event.dateTime);
  } catch (err) {
    const msg = (err as Error).message;
    if (msg.includes('Not enough seats')) throw new ConflictError(msg);
    throw new BadRequestError(msg);
  }

  const updated = await prisma.event.updateMany({
    where: { id: eventId, seatsAvailable: { gte: tickets } },
    data: { seatsAvailable: { decrement: tickets } },
  });

  if (updated.count === 0) {
    throw new ConflictError('Not enough seats available');
  }

  const totalPrice = calculateTotalPrice(event.ticketPrice, tickets);

  return prisma.booking.create({
    data: {
      userId,
      eventId,
      tickets,
      totalPrice,
      status: 'confirmed',
    },
    include: { event: true },
  });
}


        if (updated.count === 0) {
          throw new ConflictError('Not enough seats available');
        }

        const totalPrice = calculateTotalPrice(event.ticketPrice, tickets);

        return tx.booking.create({
          data: {
            userId,
            eventId,
            tickets,
            totalPrice,
            status: 'confirmed',
          },
          include: { event: true },
        });
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const msg = (err as Error)?.message || '';
      const isLockError =
        code === 'P2034' ||
        code === 'P1008' ||
        code === 'P2028' ||
     
        msg.includes('SQLITE_BUSY') ||
        msg.includes('database is locked') ||
        msg.includes('Transaction failed');
      if (isLockError && attempt < 5) {
        await new Promise((r) => setTimeout(r, 30 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
}

export async function addSeatsToEvent(eventId: string, seats: number) {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new BadRequestError('Seats must be a whole number of at least 1');
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new NotFoundError('Event not found');
  }

  return prisma.event.update({
    where: { id: eventId },
    data: { seatsAvailable: { increment: seats } },
  });
}

export async function getUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
}

export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }
    if (booking.status === 'cancelled') {
      throw new ConflictError('Booking is already cancelled');
    }
    if (booking.event.dateTime <= new Date()) {
      throw new BadRequestError('Cannot cancel booking after the event has started');
    }

    const updatedBooking = await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' },
      include: { event: true },
    });

    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });

    return updatedBooking;
  });
}
