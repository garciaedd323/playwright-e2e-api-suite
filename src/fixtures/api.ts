import { test as base, expect } from '@playwright/test';
import { ADMIN } from '../../test-data/booking';

type ApiFixtures = {
  authToken: string;
};

export const test = base.extend<ApiFixtures>({
  authToken: async ({ request }, use) => {
    const login = await request.post('/auth', { data: ADMIN });
    const body = await login.json();
    expect(body.token).toBeTruthy();
    await use(body.token);
  },
});

export { expect } from '@playwright/test';
