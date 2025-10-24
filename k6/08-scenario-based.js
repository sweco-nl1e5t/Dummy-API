import http from 'k6/http';
import { check, sleep } from 'k6';

// Scenario-based testing - multiple scenarios running in parallel
// Real-world apps have different user behaviors happening simultaneously
// Scenarios let you model this: readers, writers, admins all active at once
export const options = {
  // 'scenarios' replace the simple vus/duration model with more sophisticated execution
  scenarios: {
    // Scenario 1: Constant load of readers
    readers: {
      // 'executor' defines how VUs are scheduled - different executors for different patterns
      executor: 'constant-vus',  // Maintains constant number of VUs
      vus: 10,                     // Always 10 readers active
      duration: '1m',              // Run for 1 minute
      exec: 'readData',            // Call the readData() function (not default())
    },
    
    // Scenario 2: Ramping writers (runs in parallel with readers!)
    writers: {
      executor: 'ramping-vus',     // VUs increase/decrease over time
      startVUs: 0,                 // Start with 0 writers
      stages: [
        { duration: '20s', target: 5 },   // Ramp up writers
        { duration: '20s', target: 5 },   // Steady state
        { duration: '20s', target: 0 },   // Ramp down
      ],
      exec: 'writeData',           // Call the writeData() function
    },
    
    // Scenario 3: Fixed number of iterations per VU
    updaters: {
      executor: 'per-vu-iterations',  // Each VU runs exact number of iterations
      vus: 3,                          // 3 VUs
      iterations: 10,                  // Each VU runs 10 iterations = 30 total
      maxDuration: '1m',               // Safety limit (stop after 1m even if not done)
      exec: 'updateData',              // Call the updateData() function
    },
  },
};

const BASE_URL = 'http://localhost:3000/api/demo';

// Named export functions (not default) - called by scenario 'exec' property
// Scenario 1: Read operations - simulates users browsing/viewing data
export function readData() {
  const response = http.get(BASE_URL);
  check(response, {
    // Prefix check names with scenario name for clarity in results
    'read: status is 200': (r) => r.status === 200,
  });
  sleep(1);
}

// Scenario 2: Write operations - simulates users creating data
export function writeData() {
  const payload = JSON.stringify({
    action: 'create',
    // Date.now() generates unique data for each iteration
    data: `Item-${Date.now()}`,
  });
  
  const params = {
    headers: { 'Content-Type': 'application/json' },
  };
  
  const response = http.post(BASE_URL, payload, params);
  check(response, {
    'write: status is 201': (r) => r.status === 201,
  });
  sleep(2);  // Writers might take longer between actions
}

// Scenario 3: Update operations - simulates users editing data
export function updateData() {
  const payload = JSON.stringify({
    action: 'update',
    // Random ID to simulate updating different records
    id: Math.floor(Math.random() * 100),
  });
  
  const params = {
    headers: { 'Content-Type': 'application/json' },
  };
  
  const response = http.put(BASE_URL, payload, params);
  check(response, {
    'update: status is 200': (r) => r.status === 200,
  });
  sleep(1);
}

// Scenarios provide:
// - Different user behaviors running concurrently
// - Independent load profiles per scenario
// - Separate metrics tracking per scenario
// - More realistic traffic patterns
