import http from 'k6/http';
import { check, sleep } from 'k6';
// SharedArray allows data sharing between VUs without copying to each one
// Critical for memory efficiency when using large datasets
import { SharedArray } from 'k6/data';

// Data parameterization - using different test data
// Instead of hardcoding test data, use real-like data for more realistic tests
export const options = {
  vus: 5,
  duration: '20s',
};

// SharedArray: Loads data once and shares memory across all VUs
// Without SharedArray, each VU would get its own copy (huge memory waste)
// First param: name (for debugging), second: function that returns the array
const testData = new SharedArray('test users', function () {
  // This function runs ONCE during init, not per-VU or per-iteration
  // In real tests, you might load from CSV/JSON file using open()
  return [
    { name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
    { name: 'Bob Smith', email: 'bob@example.com', role: 'user' },
    { name: 'Carol White', email: 'carol@example.com', role: 'moderator' },
    { name: 'David Brown', email: 'david@example.com', role: 'user' },
    { name: 'Eve Davis', email: 'eve@example.com', role: 'admin' },
  ];
});

const BASE_URL = 'http://localhost:3000/api/demo';

export default function () {
  // Select random user from test data
  // Math.random() generates different value each iteration = varied test data
  const user = testData[Math.floor(Math.random() * testData.length)];
  
  // Build request payload using selected user data
  const payload = JSON.stringify({
    name: user.name,
    email: user.email,
    role: user.role,
    timestamp: new Date().toISOString(),
  });
  
  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const response = http.post(BASE_URL, payload, params);
  
  // Validate that API correctly processed our specific user data
  check(response, {
    'status is 201': (r) => r.status === 201,
    // Verify echoed data matches what we sent
    'correct name echoed': (r) => r.json('receivedData.name') === user.name,
    'correct email echoed': (r) => r.json('receivedData.email') === user.email,
    'correct role echoed': (r) => r.json('receivedData.role') === user.role,
  });
  
  sleep(1);
}

// Data parameterization benefits:
// - More realistic test scenarios (different users, products, etc.)
// - Test edge cases (special characters, long strings, etc.)
// - Easier to maintain (data separate from test logic)
// - Can load from external files (CSV, JSON) for large datasets
