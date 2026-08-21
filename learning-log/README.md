# Learning Log — Job Portal (CareerNest)

This is not documentation for the project. It is a record of decisions made
while building it, written down while the reasoning is still fresh, so that
future-me does not have to relearn the same lesson twice.

Each file below is one real decision from the git history, not a tutorial
topic picked at random. The order matches the order things actually
happened, commit by commit.

## The state of the project right now, honestly

This is a backend skeleton for a job portal, built with Express and
TypeScript. As of today:

- The folder structure exists for six features (auth, jobs, companies,
  applicants, applications, admin), but every route file is empty. Nothing
  in those features actually works yet.
- Postgres and Redis run locally through Docker, but nothing in the app
  code talks to them yet — `db.ts` and `redis.ts` are empty files.
- Environment variables are validated with Zod before the app starts.
- There is one working route: `/health`.

That is the whole app so far. It is scaffolding, and it is supposed to
look like scaffolding at this stage. The point of writing that down here is
so that six months from now, reading this log doesn't create a false
memory of having built more than was actually built.

## Reading order

1. [feature-based-structure.md](feature-based-structure.md) — how the code
   is organized, and why by feature instead of by file type.
2. [docker-and-local-services.md](docker-and-local-services.md) — running
   Postgres and Redis locally, and a real bug this project shipped and
   never noticed until now.
3. [environment-config.md](environment-config.md) — validating settings
   once at startup instead of trusting `process.env` everywhere.
4. [health-checks.md](health-checks.md) — the first working endpoint, and
   the difference between "alive" and "ready."

## How to keep using this log

When a decision gets made — a library gets picked, a structure gets
chosen, a config gets written — add one file for it, written the same way:

- Why this came up. What problem forced the decision.
- What was actually built. Point at real files and real lines.
- The one mental model worth keeping, stated as a picture or comparison
  that would still make sense read cold, a year from now.
- Any mistake made along the way, kept in rather than cleaned up. The
  mistake is usually the most useful part of the entry.
- What the production-grade version of this idea looks like, so the gap
  between "works on my machine" and "works for real" stays visible.
- One rule, one sentence, stated plainly enough to actually remember.

Do not write an entry for something copied without understanding it.
Silence in the log is more honest than a summary of something not yet
understood.
