import { test, expect } from '../../src/fixtures/api';
import { NEW_BOOKING, NEW_BOOKING_TWO, UPDATE_BOOKING } from '../../test-data/booking';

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

  test('delete a booking @regression', async ({ request, authToken }) => {
    const response = await request.post('/booking', { data: NEW_BOOKING_TWO });
    expect(response.status()).toBe(200);
    const body = await response.json();
    const bookingId = body.bookingid;

    const responseDelete = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${authToken}` },
    });

    // Restful-Booker returns 201 on DELETE instead of 200/204
    expect(responseDelete.status()).toBe(201);

    const responseGet = await request.get(`/booking/${bookingId}`);
    expect(responseGet.status()).toBe(404);
  });
});
