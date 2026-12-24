# Baby's Big Adventure

A mobile-first Christmas baby arrival tracker with a live Yes/No Christmas prediction poll.

## Run locally
`npm install` then `npm start`. Open http://localhost:3000.

## Persistence
Set `DATABASE_URL` to a PostgreSQL connection string for shared, durable voting. Without it, the app runs in preview mode with temporary in-memory votes. The app never invents medical milestones; family updates must be confirmed before being published.

## Deploy
Node 20+ web service. Build: `npm install`. Start: `npm start`. Health check: `/healthz`.
