// import http from 'k6/http';
// import { check, sleep } from 'k6';

// // Smoke test - minimal load to verify system works
// // Purpose: Quick sanity check before running heavier tests
// // Run this FIRST to catch obvious problems (config errors, connection issues, etc.)
// // Think: "Is there smoke coming from the system?" before applying real load
// export const options = {
//   vus: 1,              // Just 1 user - minimal load
//   duration: '1m',      // Short duration - quick feedback
//   thresholds: {
//     // Smoke tests should have strict thresholds - system should be healthy
//     'http_req_failed': ['rate<0.01'],    // Almost no errors acceptable
//     'http_req_duration': ['p(95)<500'],  // Should be fast with just 1 user
//   },
// };

// const BASE_URL = 'http://localhost:3000/api/demo';

// export default function () {
//   // Test GET - verify read operations work
//   const getResponse = http.get(BASE_URL);
//   check(getResponse, {
//     'GET: status is 200': (r) => r.status === 200,
//     'GET: has message': (r) => r.json('message') !== undefined,
//   });
  
//   // Longer sleep in smoke test - we're not testing performance, just functionality
//   sleep(2);
  
//   // Test POST - verify write operations work
//   const postPayload = JSON.stringify({ test: 'smoke test' });
//   const params = {
//     headers: { 'Content-Type': 'application/json' },
//   };
  
//   const postResponse = http.post(BASE_URL, postPayload, params);
//   check(postResponse, {
//     'POST: status is 201': (r) => r.status === 201,
//   });
  
//   sleep(2);
// }

// // Smoke test in CI/CD pipeline:
// // 1. Deploy new version
// // 2. Run smoke test (1-2 minutes)
// // 3. If passes → proceed to load tests
// // 4. If fails → stop immediately, don't waste resources on broken deployment
