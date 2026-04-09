import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const BASE_URL = __ENV.API_URL || 'http://localhost:5000/api';

export const options = {
  stages: [
    { duration: '2m', target: 20 },
    { duration: '5m', target: 50 },
    { duration: '5m', target: 100 },
    { duration: '3m', target: 0 },
  ],
  thresholds: { http_req_duration: ['p(99)<2000'], error_rate: ['rate<0.1'] },
};

export default function () {
  const endpoints = [
    `${BASE_URL}/health`, `${BASE_URL}/products?page=1&limit=20`,
    `${BASE_URL}/categories`, `${BASE_URL}/products/featured`, `${BASE_URL}/search?q=wireless`,
  ];
  const url = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(url);
  check(res, { 'status is 200': (r) => r.status === 200 });
  errorRate.add(res.status !== 200);
  sleep(Math.random() * 2 + 0.5);
}
