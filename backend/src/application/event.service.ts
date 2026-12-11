import { Prisma } from '@prisma/client';
import { prisma } from '../infrastructure/prisma';
import { ConflictError, NotFoundError } from '../domain/errors';

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface SearchEventsQuery {
  name?: string;
  venue?: string;
  category?: string;
  fromDate?: string;
  toDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function createEvent(input: CreateEventInput) {
  const existing = await prisma.event.findUnique({ where: { eventCode: input.eventCode } });
  if (existing) {
    throw new ConflictError(`Event code "${input.eventCode}" already exists`);
  }
  return prisma.event.create({ data: input });
}

export async function listUpcomingEvents() {
  return prisma.event.findMany({
    where: { dateTime: { gt: new Date() } },
    orderBy: { dateTime: 'asc' },
  });
}

export async function searchEvents(query: SearchEventsQuery) {
  const where: Prisma.EventWhereInput = {};

  if (query.name) where.name = { contains: query.name };
  if (query.venue) where.venue = { contains: query.venue };
  if (query.category) where.category = { equals: query.category };

  if (query.fromDate || query.toDate) {
    where.dateTime = {
      ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
      ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
    };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.ticketPrice = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  return prisma.event.findMany({
    where,
    orderBy: { dateTime: 'asc' },
  });
}

export async function updateEvent(id: string, input: Partial<CreateEventInput>) {
  const current = await prisma.event.findUnique({ where: { id } });
  if (!current) {
    throw new NotFoundError('Event not found');
  }

  if (input.eventCode && input.eventCode !== current.eventCode) {
    const duplicate = await prisma.event.findUnique({ where: { eventCode: input.eventCode } });
    if (duplicate) {
      throw new ConflictError(`Event code "${input.eventCode}" already exists`);
    }
  }

  return prisma.event.update({ where: { id }, data: input });
}

export async function deleteEvent(id: string) {
  const current = await prisma.event.findUnique({ where: { id } });
  if (!current) {
    throw new NotFoundError('Event not found');
  }
  await prisma.event.delete({ where: { id } });
  return { message: 'Event deleted' };
}
