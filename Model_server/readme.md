The working method

Build in thin, working layers. After each phase, the project must run, be committed, and be describable in one sentence. Never leave it half-broken for a week. This keeps you motivated and gives you something showable at every stage.

Stack
Need	Use
API	FastAPI + Pydantic
Database	PostgreSQL + SQLAlchemy + Alembic (migrations)
Cache, rate limits	Redis
Background jobs	Celery or RQ (RQ is simpler to start)
Packaging	Docker + docker-compose
Tests	pytest
CI	GitHub Actions
Load testing	Locust
Deploy	Render, Railway or Fly.io
Repo layout
model-serving-platform/
  app/
    api/          # routes: auth, predict, models, jobs
    core/         # config, security, rate limiting
    db/           # models, migrations
    services/     # model loading, registry, caching
    workers/      # batch job tasks
  models_store/   # saved model artifacts (versioned)
  tests/
  docker-compose.yml
  README.md
Phase 0: Setup (2 to 3 days)
Create the repo, virtual environment, linting and a basic README.
Export your spam classifier cleanly: one function, predict(text) -> label, score, plus a saved artifact (pickle or ONNX) and a version string.
Write down the scope in the README: "Phase 1 to 4 are mandatory, 5 to 6 are stretch."

Done when: you can load the model and predict from a Python script.

Phase 1: Basic model API (week 1 to 2)
POST /v1/predict/spam with Pydantic input validation (non-empty text, max length).
GET /health and GET /v1/models (lists available models).
Load the model once at startup, not on every request.
Consistent error format, such as { "error": "...", "code": "..." }.
Dockerfile and a first deployment with a live link.

Done when: anyone can hit your live URL and get a spam prediction.

Phase 2: Database, auth and logging (week 3)
Tables: users, api_keys, predictions.
Signup/login, then API-key creation. Store only hashed keys, never the raw key.
Require a valid key on predict endpoints.
Log every prediction (input hash, output, latency, model version, key ID). Hash inputs instead of storing raw emails.
Alembic migrations from the start.

Done when: requests without a valid key get rejected, and every valid request shows up in the database.

Phase 3: Redis, rate limiting and caching (week 4)
Per-key rate limits (for example 60 requests/min) using Redis counters, returning HTTP 429 with a Retry-After header.
Cache predictions by input hash with an expiry time.
Write a test that proves the limit works and a repeated input returns a cached result.

Done when: you can show 61 requests in a minute and the last one gets blocked.

Phase 4: Model registry, versions and rollback (week 5)
Tables: models, model_versions (version, artifact path, metrics, status).
Endpoints to register a new version, activate one, and roll back.
Optional canary: send a configurable percentage of traffic to a new version.
Store the version in each prediction log, so you can compare versions.

Done when: you can ship v2, see it handle 10% of traffic, then switch back to v1 without redeploying.

Checkpoint: if time is short, stop here. This is already a strong project.

Phase 5: Async batch jobs (week 6)
POST /v1/jobs accepts a CSV upload and returns a job ID immediately.
A worker processes it in chunks, with states: queued, running, failed, done.
GET /v1/jobs/{id} shows progress, and a download link when finished.
Retries with backoff, and one bad row must not kill the entire job.

Done when: a 10,000-row file processes in the background while the API stays responsive.

Phase 6: Quality, monitoring and docs (week 7)
Tests: unit tests for auth, rate limiting and registry logic, plus API tests. Aim for meaningful coverage of the main paths, not a percentage target.
CI: run tests on every push.
Load test: Locust runs against the deployed app. Record real numbers: requests/second and p95 latency, with and without caching.
Monitoring: a /metrics endpoint (Prometheus format) or a simple stats page: request count, error rate, latency.
README: architecture diagram, setup steps, API examples, results table, a "design decisions" section (why Postgres, why Redis, why RQ), and "limitations and what I'd do at scale."
Demo: a 2-minute video or GIF.
Phase 7: Add the second model

Once the platform works, serve your first regression model as /v1/predict/<name> through the same registry. Adding it should take very little effort, which proves the platform is genuinely reusable. That's a good thing to mention in interviews.

Weekly rhythm
Habit	Why
Commit small and often, with clear messages	Your Git history is part of your portfolio
Write the test right after each feature	Cheaper than retrofitting later
Keep a short DECISIONS.md with each choice and why	Gives you interview answers
One live deployment, updated each phase	Avoids a last-minute deploy scramble
20 to 30 min of DSA daily alongside	Interviews test it regardless of your projects
Things to avoid
Don't start with Kubernetes, microservices or a fancy frontend. A clean docker-compose setup is enough.
Don't store raw user inputs without thinking about privacy. Hash or truncate them.
Don't skip the README. A great project with a weak README gets skipped.
Don't build all phases before deploying. Deploy at Phase 1 and keep it live.
What to be able to explain in interviews
Why the model loads at startup, not per request
How your rate limiter works and what happens at the edge of a time window
How you hash and verify API keys
What happens when a batch job fails halfway
How rollback works and what you'd change at 100x the traffic