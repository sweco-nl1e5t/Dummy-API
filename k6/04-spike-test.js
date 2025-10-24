import http from 'k6/http';
import { check, sleep } from 'k6';

// Spike test - sudden increase in load to test system resilience
// Purpose: Verify the system can handle sudden traffic bursts and recover gracefully
// Real-world scenario: Black Friday sales, breaking news, viral social media posts
export const options = {
  stages: [
    { duration: '10s', target: 5 },    // Normal load baseline
    { duration: '5s', target: 100 },   // SPIKE! Rapid increase (20x) in just 5 seconds
    { duration: '10s', target: 100 },  // Sustained spike - can system handle it?
    { duration: '5s', target: 5 },     // Traffic drops back down quickly
    { duration: '10s', target: 5 },    // Recovery period - system should stabilize
  ],
  thresholds: {
    // During spikes, we expect slower response times but should still be reasonable
    'http_req_duration': ['p(95)<1000'], // 95% under 1 second even during spike
    // 'http_req_failed' tracks the rate of failed requests (4xx, 5xx status codes)
    'http_req_failed': ['rate<0.05'],    // Less than 5% errors (allows some failures under stress)
  },
};

export default function () {
  const response = http.get('http://localhost:3000/api/demo');
  
  check(response, {
    'status is 200': (r) => r.status === 200,
  });
  
  // Shorter sleep = more requests per second per VU
  sleep(0.5);
}
