# BrainBolt Quiz

Adaptive infinite quiz platform. Difficulty adapts based on correct/wrong answers.

## Requirements

- Node.js 18+
- Redis (optional, for caching)

## Setup

```bash
npm install
```

## Run locally

```bash
# Start Redis (if using)
# redis-server

# Seed questions (required before first use)
npm run seed

# Start dev server
npm run dev
```

## Run with Docker

```bash
docker compose up -d
docker compose run --rm app node scripts/seed-questions.js
```

App: http://localhost:3000

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v1/quiz/next?userId=...` | GET | Get next question |
| `/v1/quiz/answer` | POST | Submit answer |
| `/v1/quiz/metrics?userId=...` | GET | User performance metrics |
| `/v1/leaderboard/score` | GET | Top scores |
| `/v1/leaderboard/streak` | GET | Top streaks |
| `/health` | GET | Health check |
