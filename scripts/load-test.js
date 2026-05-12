import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 }, // Ramp-up to 20 users
    { duration: '1m', target: 100 }, // Ramp-up to 100 concurrent users
    { duration: '2m', target: 100 }, // Stay at 100 concurrent users
    { duration: '30s', target: 0 }, // Ramp-down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    http_req_failed: ['rate<0.01'], // Less than 1% of requests should fail
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/v1';

// Provide default credentials or inject via env
const USERNAME = __ENV.TEST_USERNAME || 'admin@ispcrm.com';
const PASSWORD = __ENV.TEST_PASSWORD || 'Password123!';

export default function () {
  // 1. Login
  const loginPayload = JSON.stringify({
    email: USERNAME,
    password: PASSWORD,
  });

  const loginHeaders = {
    'Content-Type': 'application/json',
  };

  const loginRes = http.post(`${BASE_URL}/auth/login`, loginPayload, {
    headers: loginHeaders,
  });

  check(loginRes, {
    'login status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    'login has access_token': (r) => {
      try {
        const body = JSON.parse(r.body);
        return !!body.data?.access_token;
      } catch (e) {
        return false;
      }
    },
  });

  let token = '';
  if (loginRes.status === 200 || loginRes.status === 201) {
    try {
      const body = JSON.parse(loginRes.body);
      token = body.data?.access_token;
    } catch (e) {}
  }

  // If login failed, sleep and retry next iteration
  if (!token) {
    sleep(1);
    return;
  }

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };

  // 2. Get Customers
  const customerRes = http.get(`${BASE_URL}/customers`, {
    headers: authHeaders,
  });

  check(customerRes, {
    'customer list status is 200': (r) => r.status === 200,
  });

  // 3. Get Pipeline (Opportunities)
  const pipelineRes = http.get(`${BASE_URL}/opportunities`, {
    headers: authHeaders,
  });

  check(pipelineRes, {
    'pipeline status is 200': (r) => r.status === 200,
  });

  // Optional: Add some random sleep to simulate user think time
  sleep(Math.random() * 2 + 1); // 1-3 seconds
}
