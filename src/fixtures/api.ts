import { test as base, expect } from '@playwright/test';
import { ADMIN, NEW_BOOKING } from '../../test-data/booking';

type ApiFixtures = {
  authToken: string;
  createdBooking: number;
};

export const test = base.extend<ApiFixtures>({
  authToken: async ({ request }, use) => {
    const login = await request.post('/auth', { data: ADMIN });
    const body = await login.json();
    expect(body.token).toBeTruthy();
    await use(body.token);
  },
  createdBooking: async ({ request, authToken }, use) => {
    const response = await request.post('/booking', { data: NEW_BOOKING });
    expect(response.status()).toBe(200);
    const body = await response.json();
    const bookingId = body.bookingid;
    await use(bookingId);
    await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${authToken}` },
    });
  },
});

export { expect } from '@playwright/test';
