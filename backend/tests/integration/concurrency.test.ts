jest. setTimeout(15000);
import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/prisma';

describe('Concurrency Safety: Atomic Seat Booking', () => {
  const tokens: string[] = [];
  let eventId: string;

  beforeAll(async () => {
    await prisma.booking.deleteMany({ where: { event: { eventCode: 'RACE-TEST-001' } } });
    await prisma.event.deleteMany({ where: { eventCode: 'RACE-TEST-001' } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'race-test-' } } });

    for (let i = 0; i < 10; i++) {
      const res = await request(app).post('/api/auth/register').send({
        name: `Racer ${i}`,
        email: `race-test-${i}@example.com`,
        password: 'Password123!',
      });
      tokens.push(res.body.token);
    }

    const event = await prisma.event.create({
      data: {
        eventCode: 'RACE-TEST-001',
        name: 'Limited VIP Concert',
        venue: 'Secret Loft',
        category: 'concert',
        dateTime: new Date(Date.now() + 3 * 86_400_000),
        ticketPrice: 100,
        seatsAvailable: 3,
      },
    });
    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({ where: { event: { eventCode: 'RACE-TEST-001' } } });
    await prisma.event.deleteMany({ where: { eventCode: 'RACE-TEST-001' } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'race-test-' } } });
    await prisma.$disconnect();
  });

  it('prevents overselling when 10 users simultaneously book the last 3 seats', async () => {
    const requests = tokens.map((token) =>
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 })
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(3);
    expect(conflicts).toHaveLength(7);

    const finalEvent = await prisma.event.findUnique({ where: { id: eventId } });
    expect(finalEvent?.seatsAvailable).toBe(0);
  });
});
