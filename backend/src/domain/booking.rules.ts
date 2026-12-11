export function validateBookingRequest(
  tickets: number,
  seatsAvailable: number,
  eventDateTime: Date,
  now: Date = new Date()
): void {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new Error('Tickets must be a whole number of at least 1');
  }
  if (eventDateTime <= now) {
    throw new Error('Cannot book past events');
  }
  if (tickets > seatsAvailable) {
    throw new Error('Not enough seats available');
  }
}

export function calculateTotalPrice(ticketPrice: number, tickets: number): number {
  return Number((ticketPrice * tickets).toFixed(2));
}
