import { test, expect } from '@playwright/test';

test('API is up @smoke', async ({ request }) => {
  const response = await request.get('/ping');
  //restful - booker returns 201 on /ping instead of the standard 200
  expect(response.status()).toBe(201);
});
