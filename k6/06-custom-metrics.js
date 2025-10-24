import http from 'k6/http';
import { check, sleep } from 'k6';
// Import custom metric types - these let you track application-specific metrics
import { Counter, Trend, Rate, Gauge } from 'k6/metrics';

// Custom metrics demonstration
// k6 provides built-in metrics, but you can create your own for business/app-specific tracking
export const options = {
  vus: 5,
  duration: '20s',
};

// Define custom metrics (must be defined outside the default function)
// Counter: Cumulative metric - only increases (think: total orders, total errors)
const customCounter = new Counter('custom_api_calls');

// Trend: Tracks min, max, avg, percentiles - for timing data
const customTrend = new Trend('custom_response_time');

// Rate: Tracks percentage of non-zero values (success rate, error rate)
const customRate = new Rate('custom_success_rate');

// Gauge: Tracks the latest value - for current state (active users, queue length)
const customGauge = new Gauge('custom_active_requests');

export default function () {
  // Gauge: Increment when request starts (tracks current active requests)
  customGauge.add(1);
  
  // Manual timing measurement
  const startTime = Date.now();
  const response = http.get('http://localhost:3000/api/demo');
  const endTime = Date.now();
  
  // Counter: Add 1 to total API calls
  customCounter.add(1);
  
  // Trend: Record this request's duration for statistical analysis
  customTrend.add(endTime - startTime);
  
  // check() returns true if all checks pass, false otherwise
  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'has message': (r) => r.json('message') !== undefined,
  });
  
  // Rate: Add success (true=1, false=0) - calculates success percentage
  customRate.add(success);
  
  // Gauge: Decrement when request completes
  customGauge.add(-1);
  
  sleep(1);
}

// Custom metrics appear in the end-of-test summary alongside built-in metrics
// Use them to track business KPIs, custom SLAs, or application-specific measurements
