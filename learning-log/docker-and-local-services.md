# Running Postgres and Redis locally with Docker

## Why this came up

The app needs a real database and a real cache to talk to, but installing
Postgres and Redis directly onto the machine — with their own version
quirks, their own startup services, their own leftover state from other
projects — is exactly the kind of setup pain that makes "works on my
machine" true for only one machine. Docker Compose describes both services
in a single file instead, so anyone with Docker installed can bring up the
same environment with one command.

This happened in two commits. The first, "Minimal Docker file," got
something running at all: bare `postgres` and `redis` images, ports
exposed, nothing else. The second, "Docker volumes," went back and
hardened it: pinned image versions, added a named volume so Postgres data
survives a restart, and added a healthcheck.

## What was actually built

`server/docker-compose.yaml`, in its current state:

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: portal
      POSTGRES_PASSWORD: localdevpw
      POSTGRES_DB: jobportal
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["[CMD-SHELL]","pg_isready -U portal"]
      interval: 5s
      timeout: 3s
      retries: 5

  redis:
    image: redis:7
    ports:
      - "6379:6379"

volumes:
  pgdata:
```

## The mental model worth keeping

A `docker-compose.yaml` file is a recipe card, not a running kitchen. It
describes what containers should exist, what image each one is built
from, what ports it exposes, and what state it's allowed to keep — but
nothing is actually running until `docker compose up` is executed. Keeping
that separation clear in your head — the file is the plan, the container
is the plan carried out — makes the rest of Docker's vocabulary click into
place:

- **Image** (`postgres:16`): a frozen snapshot of an entire piece of
  software, versioned so that `16` always means the same Postgres major
  version, today and a year from now. Pulling a bare `postgres` with no
  tag means "whatever the latest version happens to be right now," which
  silently changes underneath you every time the image gets re-pulled.
  Pinning to `:16` and `:7` in the second commit was the right instinct —
  it trades a small amount of flexibility for the much larger benefit of
  the environment being the same tomorrow as it is today.

- **Volume** (`pgdata`): the actual location on the real hard drive where
  Postgres's data files live, mapped into the container's filesystem.
  Containers are meant to be disposable — delete one, rebuild it, and
  nothing is supposed to be lost, because nothing important was supposed
  to be stored only inside it. Data is the exception. A volume is the
  mechanism that keeps the database's actual data outside the disposable
  container, so tearing the container down and bringing it back up doesn't
  wipe every job listing that was ever created.

- **Healthcheck**: a way of telling Docker "don't just report this
  container as running — actually ask it whether it's ready to do work."
  `pg_isready` is Postgres's own tool for answering exactly that question.
  Without a healthcheck, "container started" and "container ready to
  accept connections" look identical from the outside, and that gap is
  where a specific, familiar bug lives: the app boots first and tries to
  connect to a database that technically exists but hasn't finished
  starting up yet.

## The mistake actually found while writing this log

Look closely at the healthcheck line:

```yaml
test: ["[CMD-SHELL]","pg_isready -U portal"]
```

Docker's healthcheck `test` field, written as a list, expects its first
element to be the literal keyword `CMD-SHELL` — not the keyword wrapped in
square brackets. As written, Docker will try to run a program whose name
is literally `[CMD-SHELL]`, which does not exist. This healthcheck has
never once passed. The correct version is:

```yaml
test: ["CMD-SHELL", "pg_isready -U portal"]
```

Nothing caught this because YAML doesn't know the difference — the file is
perfectly valid YAML either way, so it loads without complaint and fails
silently at the one job it had. This is worth keeping as its own lesson,
separate from Docker specifically: a config file being syntactically valid
is not the same as it being semantically correct, and the tooling usually
can't tell those two apart for you.

## What production-grade looks like

`docker-compose.yaml` here is a local development convenience, not a
deployment strategy. A production Postgres instance is almost always a
managed database service run by someone else, not a container an
engineer starts by hand on a server. The specific tool changes at that
scale, but the habits built here carry forward directly: pin exact
versions instead of trusting "latest," keep data storage separate from
disposable compute, and never assume a service is ready just because it
reports as started. Those three habits are what "production-grade" is
actually pointing at — not Docker itself.

## The rule to remember forever

Never trust "the container started" as proof that a service is usable.
Always ask it, in its own language, whether it's actually ready — and
then check that the question you wrote is one it can understand.
