import http from 'k6/http';
import { check, sleep } from 'k6';

// QuickPizza is Grafana's public demo app, made for practicing k6.
const BASE_URL = 'https://quickpizza.grafana.com';

export const options = {
  vus: 2,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<800'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/quotes`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'has quotes': (r) => r.body.includes('quotes'),
  });

  sleep(1);
}
