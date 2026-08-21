# The health check route

## Why this came up

This was the first endpoint written whose entire purpose is not to serve
the product, but to answer one narrow question from the outside: is this
thing alive. Everything before it was setup; this is the first line of
actual runtime behavior in the app.

## What was actually built

`server/src/app.ts`:

```ts
app.get("/health", async (req, res) => {
    return res.status(200).json({
        status: "OK",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
    });
});
```

A `GET /health` request returns a 200 with a status string, how many
seconds the process has been running, and the current time.

## The mental model worth keeping

A health check is the app taking its own pulse and exposing the reading,
so something outside it — a load balancer, an orchestrator, a monitoring
tool, or just a person running `curl` — can ask "are you okay?" without
needing to understand anything about what the app actually does
internally.

This is the same idea already sitting in `docker-compose.yaml`: the
`pg_isready` healthcheck written for Postgres exists for exactly this
reason, and now the app has one for itself too. That's worth noticing as
a pattern rather than two unrelated features — this project already has
two health checks, one for the database container and one for the app
process, and both exist to answer the same underlying question: don't
assume "it started" means "it works."

## What this endpoint proves, and what it doesn't

A 200 response with a growing `uptime` proves the Node process is alive
and Express can respond to a request. It does not prove the database or
Redis are reachable — `db.ts` and `redis.ts` are still empty files, so
there's genuinely nothing for this route to check yet. That's the right
state for where the project is, but it's worth keeping the distinction
clear for later: a **liveness check** asks "is the process running at
all," and a **readiness check** asks "can this thing actually do its job
right now" — meaning can it reach its database, its cache, and anything
else it depends on. As written today, `/health` is a liveness check
wearing a readiness check's name. That's fine for a skeleton with no
database code yet. It stops being fine the moment `db.ts` is filled in and
this route still doesn't check it.

## What production-grade looks like

A production system usually wants both kinds of check, often as two
separate routes, because they're consumed differently: an orchestrator
restarts a container that fails a liveness check, but only stops routing
traffic to it — without restarting it — if it fails a readiness check.
Restarting a container that's alive but temporarily can't reach its
database doesn't fix anything and just adds churn. Collapsing both into
one `/health` route, as this project does now, is a completely normal
starting point. Splitting them is the natural next step, and the obvious
trigger for doing it is exactly when `db.ts` and `redis.ts` stop being
empty.

## The rule to remember forever

A health check that always reports OK regardless of the app's real
condition is worse than having no health check at all — it gives whatever
is watching it false confidence at the exact moment that confidence
matters most.
