import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userHash = await bcrypt.hash('User123!', 10);
  const adminHash = await bcrypt.hash('Admin123!', 10);

  await prisma.user.upsert({
    where: { email: 'user@eventpass.dev' },
    update: {},
    create: {
      name: 'Demo Attendee',
      email: 'user@eventpass.dev',
      passwordHash: userHash,
      role: 'USER',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@eventpass.dev' },
    update: {},
    create: {
      name: 'Demo Organizer',
      email: 'admin@eventpass.dev',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  const now = Date.now();
  const day = 86_400_000;

  const events = [
    {
      eventCode: 'CON-2026-01',
      name: 'Midnight Synthwave Live',
      venue: 'Aurora Amphitheater',
      category: 'concert',
      dateTime: new Date(now + 5 * day),
      ticketPrice: 79.0,
      seatsAvailable: 42,
    },
    {
      eventCode: 'TECH-2026-02',
      name: 'Craftsmanship & TDD Summit',
      venue: 'Grand Innovation Hall',
      category: 'conference',
      dateTime: new Date(now + 12 * day),
      ticketPrice: 149.0,
      seatsAvailable: 120,
    },
    {
      eventCode: 'SPT-2026-03',
      name: 'Champions Night Finals',
      venue: 'Metro Stadium',
      category: 'sports',
      dateTime: new Date(now + 18 * day),
      ticketPrice: 95.0,
      seatsAvailable: 6,
    },
    {
      eventCode: 'THT-2026-04',
      name: 'The Glass Stage (Sold Out)',
      venue: 'Royal Lyric Theatre',
      category: 'theatre',
      dateTime: new Date(now + 9 * day),
      ticketPrice: 65.0,
      seatsAvailable: 0,
    },
    {
      eventCode: 'CON-2026-05',
      name: 'Acoustic Rooftop Sessions',
      venue: 'Skyline Terrace',
      category: 'concert',
      dateTime: new Date(now + 24 * day),
      ticketPrice: 45.0,
      seatsAvailable: 30,
    },
    {
      eventCode: 'PAST-2026-00',
      name: 'Archive Winter Gala',
      venue: 'Heritage Hall',
      category: 'theatre',
      dateTime: new Date(now - 3 * day),
      ticketPrice: 55.0,
      seatsAvailable: 15,
    },
  ];

  for (const ev of events) {
    await prisma.event.upsert({
      where: { eventCode: ev.eventCode },
      update: {},
      create: ev,
    });
  }

  console.log('Seeded demo users and events.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
