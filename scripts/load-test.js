#!/usr/bin/env node
/**
 * BrainBolt - Simple load test (no extra deps).
 * Usage: node scripts/load-test.js [baseURL] [durationSec] [concurrency]
 * Example: node scripts/load-test.js http://localhost:3000 30 10
 * Requires: seeded questions and a valid userId for /v1/quiz/next.
 */

const http = require('http');
const https = require('https');

const baseURL = process.argv[2] || 'http://localhost:3000';
const durationSec = parseInt(process.argv[3] || '30', 10);
const concurrency = parseInt(process.argv[4] || '5', 10);
const userId = process.argv[5] || 'loadtest-user';

function request(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    const start = Date.now();
    mod.get(url, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, latencyMs: Date.now() - start }));
    }).on('error', reject);
  });
}

async function run() {
  const endAt = Date.now() + durationSec * 1000;
  const latencies = [];
  let completed = 0;
  let errors = 0;

  const workers = Array.from({ length: concurrency }, async () => {
    while (Date.now() < endAt) {
      try {
        const health = await request(`${baseURL}/health`);
        const next = await request(`${baseURL}/v1/quiz/next?userId=${encodeURIComponent(userId)}`);
        latencies.push(health.latencyMs, next.latencyMs);
        completed += 2;
      } catch (e) {
        errors += 1;
      }
    }
  });

  await Promise.all(workers);

  latencies.sort((a, b) => a - b);
  const n = latencies.length;
  const sum = latencies.reduce((a, b) => a + b, 0);
  const avg = n ? (sum / n).toFixed(2) : 0;
  const p50 = n ? latencies[Math.floor(n * 0.5)] : 0;
  const p95 = n ? latencies[Math.floor(n * 0.95)] : 0;
  const p99 = n ? latencies[Math.floor(n * 0.99)] : 0;
  const rps = (completed / durationSec).toFixed(1);

  console.log('--- BrainBolt load test ---');
  console.log(`Base URL: ${baseURL}`);
  console.log(`Duration: ${durationSec}s, Concurrency: ${concurrency}`);
  console.log(`Completed: ${completed} requests, Errors: ${errors}`);
  console.log(`Throughput: ${rps} req/s`);
  console.log(`Latency (ms): avg=${avg} p50=${p50} p95=${p95} p99=${p99}`);
  console.log('---');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
