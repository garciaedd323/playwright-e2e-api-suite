import http from 'k6/http';
import { check, sleep, group } from 'k6';
const BASE_URL = 'https://quickpizza.grafana.com';

export const options = {
  vus: 3,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<800'],
    checks: ['rate>0.99'],
    http_req_failed: ['rate<0.01'],
    'http_req_duration{group:::recommend pizza}': ['p(95)<500'],
    'http_req_duration{group:::get quotes}': ['p(95)<200'],
  },
};

export function setup() {
  const res = http.post(
    `${BASE_URL}/api/users/token/login`,
    JSON.stringify({ username: 'default', password: '12345678' }),
    { headers: { 'Content-Type': 'application/json' } },
  );

  check(res, {
    'status is 200': (r) => r.status === 200,
    'token is up': (r) => Boolean(r.json('token')),
  });
  return { token: res.json('token') };
}

export default function (data) {
  group('get quotes', () => {
    const res = http.get(`${BASE_URL}/api/quotes`);
    check(res, {
      'status is 200': (r) => r.status === 200,
    });
  });

  group('recommend pizza', () => {
    const res = http.post(
      `${BASE_URL}/api/pizza`,
      JSON.stringify({
        maxCaloriesPerSlice: 1000,
        mustBeVegetarian: false,
        excludedIngredients: [],
        excludedTools: [],
        maxNumberOfToppings: 5,
        minNumberOfToppings: 2,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `token ${data.token}`,
        },
      },
    );
    check(res, {
      'status is 200': (r) => r.status === 200,
      'has pizza name': (r) => Boolean(r.json('pizza.name')),
    });
  });

  sleep(1);
}
