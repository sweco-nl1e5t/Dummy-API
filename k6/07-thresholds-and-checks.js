import http from 'k6/http';
import { check, sleep } from 'k6';

// Comprehensive thresholds and checks demonstration
// Shows how to enforce SLAs (Service Level Agreements) and validate responses thoroughly
export const options = {
  vus: 10,
  duration: '30s',
  // Thresholds = Pass/Fail criteria for the entire test
  // If ANY threshold fails, the test exits with non-zero code (useful for CI/CD)
  thresholds: {
    // 'rate' measures percentage (0.01 = 1%)
    'http_req_failed': ['rate<0.01'],  // SLA: Less than 1% errors
    
    // Multiple thresholds for same metric are all evaluated
    // 'p(N)' = Nth percentile - value at which N% of requests are faster
    'http_req_duration': ['p(95)<200'],  // SLA: 95% under 200ms
    'http_req_duration': ['p(99)<500'],  // SLA: 99% under 500ms
    'http_req_duration': ['avg<100'],    // SLA: Average under 100ms
    
    // 'checks' tracks the pass rate of all check() calls
    'checks': ['rate>0.9'],  // At least 90% of all checks must pass
    
    // 'http_reqs' is total request count - 'rate' gives requests per second
    'http_reqs': ['rate>5'],  // Throughput: At least 5 requests/second
  },
};

export default function () {
  const response = http.get('http://localhost:3000/api/demo');
  
  // Comprehensive checks - validate response from multiple angles
  // Each key is the check name (shown in results), value is validation function
  const checkResult = check(response, {
    // Basic HTTP validation
    'status code is 200': (r) => r.status === 200,
    
    // Header validation - ?. is optional chaining (safe if undefined)
    'response is JSON': (r) => r.headers['Content-Type']?.includes('application/json'),
    
    // Response body structure validation
    'has message field': (r) => r.json('message') !== undefined,
    'message is not empty': (r) => r.json('message').length > 0,
    'has method field': (r) => r.json('method') === 'GET',
    'has timestamp': (r) => r.json('timestamp') !== undefined,
    
    // Data format validation
    'timestamp is valid ISO': (r) => {
      const timestamp = r.json('timestamp');
      return !isNaN(Date.parse(timestamp));  // Check if parseable as date
    },
    
    // Performance validation at individual request level
    'response time < 200ms': (r) => r.timings.duration < 200,
    
    // Response size validation
    'response size > 0': (r) => r.body.length > 0,
  });
  
  // checkResult is true only if ALL checks passed
  if (!checkResult) {
    // console.log() output appears in k6 logs (useful for debugging)
    console.log('Some checks failed!');
  }
  
  sleep(1);
}

// Checks vs Thresholds:
// - Checks: Per-request validation (did THIS request succeed?)
// - Thresholds: Overall test criteria (did the ENTIRE test meet SLAs?)
