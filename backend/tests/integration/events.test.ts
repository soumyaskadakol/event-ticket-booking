import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/prisma';

describe('Events API (/api/events)', () => {
  let userToken: string;
  let adminToken: string;

  beforeAll(async () => {
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'EVT-TEST-' } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'events-test-' } } });

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'events-test-user@example.com',
      password: 'Password123!',
    });
    userToken = userRes.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'events-test-admin@example.com',
      password: 'Password123!',
    });
    await prisma.user.update({
      where: { email: 'events-test-admin@example.com' },
      data: { role: 'ADMIN' },
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'events-test-admin@example.com',
      password: 'Password123!',
    });
    adminToken = adminLogin.body.token;
  });

  beforeEach(async () => {
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'EVT-TEST-' } } });
  });

  afterAll(async () => {
    await prisma.event.deleteMany({ where: { eventCode: { startsWith: 'EVT-TEST-' } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: 'events-test-' } } });
    await prisma.$disconnect();
  });

  const futureDate = new Date(Date.now() + 7 * 86_400_000).toISOString();
  const pastDate = new Date(Date.now() - 7 * 86_400_000).toISOString();

  it('blocks unauthenticated access to /api/events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('prevents non-admin users from creating events (403)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'EVT-TEST-001',
        name: 'Rock Night',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 50,
        seatsAvailable: 100,
      });

    expect(res.status).toBe(403);
  });

  it('allows admin to create an event and rejects duplicate eventCode', async () => {
    const payload = {
      eventCode: 'EVT-TEST-001',
      name: 'Rock Night',
      venue: 'Arena',
      category: 'concert',
      dateTime: futureDate,
      ticketPrice: 50,
      seatsAvailable: 100,
    };

    const first = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(first.status).toBe(201);
    expect(first.body.eventCode).toBe('EVT-TEST-001');

    const duplicate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(duplicate.status).toBe(409);
  });

  it('lists only upcoming events and supports multi-filter search', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-TEST-UP',
        name: 'Tech Summit',
        venue: 'Convention Center',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 120,
        seatsAvailable: 200,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-TEST-PAST',
        name: 'Old Concert',
        venue: 'Club',
        category: 'concert',
        dateTime: pastDate,
        ticketPrice: 30,
        seatsAvailable: 50,
      });

    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    const codes = listRes.body.map((e: { eventCode: string }) => e.eventCode);
    expect(codes).toContain('EVT-TEST-UP');
    expect(codes).not.toContain('EVT-TEST-PAST');

    const searchRes = await request(app)
      .get('/api/events/search?category=conference&minPrice=100&maxPrice=150&name=Tech')
      .set('Authorization', `Bearer ${userToken}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.some((e: { eventCode: string }) => e.eventCode === 'EVT-TEST-UP')).toBe(true);
  });

  it('allows admin to update and delete an event', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-TEST-UPD',
        name: 'Jazz Night',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 40,
        seatsAvailable: 80,
      });

    const eventId = created.body.id;

    const updated = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ venue: 'Grand Hall', ticketPrice: 45 });
    expect(updated.status).toBe(200);
    expect(updated.body.venue).toBe('Grand Hall');
    expect(updated.body.ticketPrice).toBe(45);

    const deleted = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
  });
});
