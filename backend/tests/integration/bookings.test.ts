import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/prisma';

describe('Bookings API (/api/events/:id/book & /api/bookings)', () => {
  let userToken: string;
  let otherUserToken: string;
  let adminToken: string;
  let upcomingEventId: string;
  let pastEventId: string;

  beforeAll(async () => {
    await prisma.booking.deleteMany({ where: { event: { eventCode: { startsWith: 'BOOK-TEST-' } } } });
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'BOOK-TEST-' } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'book-test-' } } });

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'Booker One',
      email: 'book-test-1@example.com',
      password: 'Password123!',
    });
    userToken = u1.body.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'Booker Two',
      email: 'book-test-2@example.com',
      password: 'Password123!',
    });
    otherUserToken = u2.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Booking Admin',
      email: 'book-test-admin@example.com',
      password: 'Password123!',
    });
    await prisma.user.update({
      where: { email: 'book-test-admin@example.com' },
      data: { role: 'ADMIN' },
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'book-test-admin@example.com',
      password: 'Password123!',
    });
    adminToken = adminLogin.body.token;
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany({ where: { event: { eventCode: { startsWith: 'BOOK-TEST-' } } } });
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'BOOK-TEST-' } } });

    const up = await prisma.event.create({
      data: {
        eventCode: 'BOOK-TEST-UP',
        name: 'Indie Live',
        venue: 'City Stage',
        category: 'concert',
        dateTime: new Date(Date.now() + 5 * 86_400_000),
        ticketPrice: 75,
        seatsAvailable: 10,
      },
    });
    upcomingEventId = up.id;

    const past = await prisma.event.create({
      data: {
        eventCode: 'BOOK-TEST-PAST',
        name: 'Old Show',
        venue: 'Old Hall',
        category: 'theatre',
        dateTime: new Date(Date.now() - 5 * 86_400_000),
        ticketPrice: 50,
        seatsAvailable: 10,
      },
    });
    pastEventId = past.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({ where: { event: { eventCode: { startsWith: 'BOOK-TEST-' } } } });
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'BOOK-TEST-' } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'book-test-' } } });
    await prisma.$disconnect();
  });

  it('books tickets, deducts seats, and snapshots totalPrice at booking time', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(3);
    expect(res.body.totalPrice).toBe(225);
    expect(res.body.status).toBe('confirmed');

    const updatedEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
    expect(updatedEvent?.seatsAvailable).toBe(7);

    await prisma.event.update({ where: { id: upcomingEventId }, data: { ticketPrice: 99 } });
    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookings.status).toBe(200);
    expect(myBookings.body[0].totalPrice).toBe(225);
  });

  it('rejects invalid ticket counts and past events without changing seats', async () => {
    const badCount = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });
    expect(badCount.status).toBe(400);

    const tooMany = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 99 });
    expect(tooMany.status).toBe(409);

    const pastRes = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(pastRes.status).toBe(400);

    const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
    expect(event?.seatsAvailable).toBe(10);
  });

  it('allows only the owner to cancel a booking, restores seats, and blocks double cancel', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.id;

    const forbidden = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);
    expect(forbidden.status).toBe(403);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('cancelled');

    const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
    expect(event?.seatsAvailable).toBe(10);

    const doubleCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(doubleCancel.status).toBe(409);
  });

  it('allows admin to add seats to an event', async () => {
    const forbidden = await request(app)
      .post(`/api/events/${upcomingEventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 25 });
    expect(forbidden.status).toBe(403);

    const res = await request(app)
      .post(`/api/events/${upcomingEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 25 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(35);
  });
});
