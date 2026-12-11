import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/prisma';

describe('Auth API (/api/auth)', () => {
  const testEmail = 'auth-test-user@example.com';

  beforeEach(async () => {
    await prisma.user.deleteMany({ where: { email: { startsWith: 'auth-test-' } } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { startsWith: 'auth-test-' } } });
    await prisma.$disconnect();
  });

  it('registers a new user and returns a JWT without passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: testEmail,
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.user.role).toBe('USER');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: testEmail,
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice 2',
      email: testEmail,
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
  });

  it('logs in an existing user and returns a JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: testEmail,
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
  });

  it('rejects invalid login credentials with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
  });
});
