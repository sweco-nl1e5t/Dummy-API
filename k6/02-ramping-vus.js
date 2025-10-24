import http from 'k6/http';
import { check, sleep } from 'k6';

// Ramping VUs - gradually increase and decrease load
// This simulates realistic load patterns (traffic builds up and dies down)
export const options = {
  // 'stages' define load levels over time - k6 smoothly transitions between them
  stages: [
    { duration: '10s', target: 5 },   // Ramp up: gradually add VUs to reach 5 over 10s
    { duration: '20s', target: 5 },   // Hold: maintain 5 VUs for 20s
    { duration: '10s', target: 20 },  // Spike: increase from 5 to 20 VUs over 10s
    { duration: '20s', target: 20 },  // Sustain: keep 20 VUs for 20s
    { duration: '10s', target: 0 },   // Ramp down: gradually stop all VUs over 10s
  ],
};

export default function () {
  const response = http.get('http://localhost:3000/api/demo');
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    // r.timings.duration is the total request time in milliseconds
    // This check verifies performance SLA (Service Level Agreement)
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
