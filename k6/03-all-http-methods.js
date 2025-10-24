import http from 'k6/http';
// 'group' organizes requests into logical sections for better reporting
import { check, group, sleep } from 'k6';

// Test all HTTP methods with grouping
export const options = {
  vus: 3,
  duration: '15s',
  // 'thresholds' define pass/fail criteria - test fails if any threshold is breached
  thresholds: {
    // p(95) means 95th percentile - 95% of requests must be faster than this
    'http_req_duration': ['p(95)<500'],  // Overall: 95% under 500ms
    // You can set thresholds for specific groups using the {group:::name} syntax
    'group_duration{group:::GET requests}': ['p(95)<300'],   // GET group under 300ms
    'group_duration{group:::POST requests}': ['p(95)<400'],  // POST group under 400ms
  },
};

const BASE_URL = 'http://localhost:3000/api/demo';

export default function () {
  // group() organizes related requests together in the results
  // Makes it easier to see metrics for specific user flows
  group('GET requests', function () {
    // http.get(url) - simplest HTTP method
    const getResponse = http.get(BASE_URL);
    check(getResponse, {
      'GET status is 200': (r) => r.status === 200,
      // r.json('path') parses JSON response and accesses nested properties
      'GET has correct method': (r) => r.json('method') === 'GET',
    });
  });

  sleep(0.5);

  // Group 2: POST requests
  group('POST requests', function () {
    // JSON.stringify() converts JavaScript object to JSON string
    const payload = JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      timestamp: new Date().toISOString(),
    });

    // params object contains request options (headers, tags, etc.)
    const params = {
      headers: {
        'Content-Type': 'application/json',  // Tell server we're sending JSON
      },
    };

    // http.post(url, body, params) - sends POST request with body
    const postResponse = http.post(BASE_URL, payload, params);
    check(postResponse, {
      'POST status is 201': (r) => r.status === 201,
      'POST has correct method': (r) => r.json('method') === 'POST',
      // Access nested JSON properties with dot notation in r.json()
      'POST echoed data back': (r) => r.json('receivedData.name') === 'Test User',
    });
  });

  sleep(0.5);

  // Group 3: PUT requests
  group('PUT requests', function () {
    const payload = JSON.stringify({
      id: 123,
      name: 'Updated User',
      status: 'active',
    });

    const params = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    // http.put(url, body, params) - sends PUT request (typically for updates)
    const putResponse = http.put(BASE_URL, payload, params);
    check(putResponse, {
      'PUT status is 200': (r) => r.status === 200,
      'PUT has correct method': (r) => r.json('method') === 'PUT',
    });
  });

  sleep(0.5);

  // Group 4: DELETE requests
  group('DELETE requests', function () {
    // http.del(url) - sends DELETE request (note: 'del' not 'delete' as it's a reserved keyword)
    const deleteResponse = http.del(BASE_URL);
    check(deleteResponse, {
      'DELETE status is 200': (r) => r.status === 200,
      'DELETE has correct method': (r) => r.json('method') === 'DELETE',
    });
  });

  sleep(1);
}
