// Import the http module to make HTTP requests
import http from 'k6/http';
// Import check (for assertions) and sleep (to pause between iterations)
import { check, sleep } from 'k6';

// Basic load test - constant load
// 'options' object configures the test behavior
export const options = {
  vus: 5,              // VUs (Virtual Users) - number of concurrent users simulated
  duration: '10s',     // How long the test runs (10 seconds)
};

// The default function is executed by each VU repeatedly for the duration
// Each execution is called an "iteration"
export default function () {
  // http.get() sends a GET request and returns a response object
  const response = http.get('http://localhost:3000/api/demo');
  
  // check() validates response conditions - returns true if all pass
  // First param: the response object to check
  // Second param: object with check name as key, function as value
  check(response, {
    'status is 200': (r) => r.status === 200,  // r is the response object
  });
  
  // sleep() pauses execution for specified seconds (think time between user actions)
  // Important: without sleep, VUs will hammer the API as fast as possible
  sleep(1);
}
