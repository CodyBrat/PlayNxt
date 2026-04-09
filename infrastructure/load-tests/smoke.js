import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const BASE_URL = __ENV.API_URL || 'http://localhost:5000/api';

export const options = {
  stages: [
    { duration: '1m', target: 5 },
    { duration: '3m', target: 5 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    error_rate: ['rate<0.05'],
  },
};

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, { 'health: status 200': (r) => r.status === 200 });

  const productsRes = http.get(`${BASE_URL}/products?page=1&limit=10`);
  check(productsRes, { 'products: status 200': (r) => r.status === 200, 'products: response < 500ms': (r) => r.timings.duration < 500 });
  errorRate.add(productsRes.status !== 200);

  const searchRes = http.get(`${BASE_URL}/search?q=headphones`);
  check(searchRes, { 'search: status 200': (r) => r.status === 200 });

  sleep(1);
}
