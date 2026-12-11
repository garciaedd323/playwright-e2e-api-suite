import { test, expect } from '../../src/fixtures/api';
import { NEW_BOOKING, UPDATE_BOOKING } from '../../test-data/booking';

test.describe('Booking API', () => {
  test('create a booking @smoke', async ({ request }) => {
    const response = await request.post('/booking', { data: NEW_BOOKING });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking).toEqual(NEW_BOOKING);
  });

  test('update a booking @regression', async ({ request, authToken }) => {
    const response = await request.post('/booking', { data: NEW_BOOKING });
    const body = await response.json();
    const bookIngId = body.bookingid;

    const responsePut = await request.put(`/booking/${bookIngId}`, {
      data: UPDATE_BOOKING,
      headers: { Cookie: `token=${authToken}` },
    });

    expect(responsePut.status()).toBe(200);

    const bodyPut = await responsePut.json();

    expect(bodyPut).toEqual(UPDATE_BOOKING);
  });
});
