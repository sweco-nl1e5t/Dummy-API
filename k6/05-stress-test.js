import http from 'k6/http';
import { check, sleep } from 'k6';

// Stress test - gradually increase load beyond normal capacity
// Purpose: Find the system's breaking point and observe degradation patterns
// You're looking for: When do response times increase? When do errors start?
export const options = {
  // Progressive load increase - each stage tests a higher capacity level
  stages: [
    { duration: '2m', target: 10 },   // Stage 1: Light load (establish baseline)
    { duration: '5m', target: 10 },   // Soak at light load (check for memory leaks)
    { duration: '2m', target: 20 },   // Stage 2: Medium load
    { duration: '5m', target: 20 },   // Soak at medium load
    { duration: '2m', target: 30 },   // Stage 3: Heavy load (approaching limits)
    { duration: '5m', target: 30 },   // Soak at heavy load (will it sustain?)
    { duration: '2m', target: 0 },    // Cooldown - release resources
  ],
  thresholds: {
    'http_req_duration': ['p(95)<800'],  // Performance should stay reasonable
    'http_req_failed': ['rate<0.1'],     // Up to 10% errors acceptable in stress test
  },
};

export default function () {
  const response = http.get('http://localhost:3000/api/demo');
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    // Individual check for response time - helps identify when performance degrades
    'response time OK': (r) => r.timings.duration < 1000,
  });
  
  sleep(1);
}
