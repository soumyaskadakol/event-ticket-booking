import { validateBookingRequest, calculateTotalPrice } from '../../src/domain/booking.rules';

describe('Booking Domain Rules', () => {
  const futureDate = new Date(Date.now() + 86_400_000);
  const pastDate = new Date(Date.now() - 86_400_000);

  it('rejects non-integer or zero/negative ticket counts', () => {
    expect(() => validateBookingRequest(0, 10, futureDate)).toThrow('whole number of at least 1');
    expect(() => validateBookingRequest(-2, 10, futureDate)).toThrow('whole number of at least 1');
    expect(() => validateBookingRequest(1.5, 10, futureDate)).toThrow('whole number of at least 1');
  });

  it('rejects booking when requested tickets exceed seats available', () => {
    expect(() => validateBookingRequest(5, 3, futureDate)).toThrow('Not enough seats available');
  });

  it('rejects booking for an event that has already passed', () => {
    expect(() => validateBookingRequest(2, 10, pastDate)).toThrow('Cannot book past events');
  });

  it('calculates total price from ticket price at time of booking', () => {
    expect(calculateTotalPrice(49.5, 3)).toBe(148.5);
  });
});
