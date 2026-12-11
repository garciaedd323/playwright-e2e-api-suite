import { test, expect } from '@playwright/test';
import { NEW_BOOKING } from '../../test-data/booking';

test.describe('Booking API', () => {
  test('create a booking @smoke', async ({ request }) => {
    const response = await request.post('/booking', { data: NEW_BOOKING });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking).toEqual(NEW_BOOKING);
  });
});
