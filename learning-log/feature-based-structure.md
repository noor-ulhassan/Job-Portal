# Organizing by feature, not by file type

## Why this came up

Before writing a single route, the codebase needed a shape. The obvious
default — the one almost every tutorial teaches — is to organize by what
kind of file something is: a `routes/` folder with every route in it, a
`controllers/` folder with every controller in it, a `models/` folder with
every model in it. That's usually called a layered structure.

Instead, this project was set up feature-first: `src/modules/auth/`,
`src/modules/jobs/`, `src/modules/companies/`, and so on, each holding
everything that belongs to that one part of the business. A separate
`src/shared/` folder holds the handful of things that don't belong to any
single feature.

## What was actually built

```
server/src/
  modules/
    admin/admin.routes.ts
    applicants/applicants.routes.ts
    applications/applications.routes.ts
    auth/auth.routes.ts
    companies/companies.routes.ts
    jobs/jobs.routes.ts
  shared/
    config.ts
    db.ts
    error.ts
    logger.ts
    redis.ts
  app.ts
  server.ts
```

Six feature folders, each currently holding one empty routes file. A
shared folder holding the plumbing every feature will eventually depend on.

## The mental model worth keeping

A layered structure organizes by *what kind of tool it is*. A
feature-based structure organizes by *what job it's for*.

Picture two ways to set up a workshop. In one, every screwdriver lives in
one drawer, every hammer in another, every wrench in a third — organized
by tool type. In the other, everything needed for the bike project lives
in one box, everything for the shelf project lives in another — organized
by what you're actually building. The first setup looks tidy on day one.
The moment you have five projects going at once, it's ten drawers opened
to finish one job, and putting a screwdriver back in the wrong drawer
after fixing something is now everyone's problem, not just yours.

Code works the same way. Fixing a bug in how job applications work
should mean opening one folder: `modules/applications/`. In a layered
structure, the same fix means opening `routes/`, `controllers/`,
`services/`, and `models/`, and finding the one file in each that happens
to be about applications, mixed in among fifty files that aren't.

The `shared/` folder is deliberately the boring one. It holds cross-cutting
plumbing — the database connection, the logger, the Redis client, the
config loader, shared error handling — things every feature needs but none
of them own. If `shared/` starts accumulating things that are really about
one specific feature, that's a signal a feature is hiding where it
shouldn't be.

## The mistake to notice, not fix yet

Every routes file above is zero bytes. The folders exist; the features do
not. It is easy to look at a clean structure like this and feel finished,
because the shape of "done" is already visible. Folders are not features.
None of the six modules can actually do anything yet — there's no auth
logic, no job listing logic, nothing. The Postgres and Redis containers
are already running (see the Docker entry) before a single line of code
talks to them. That's not wrong for this stage of the project, but it's
worth being honest that scaffolding this clean can create the illusion of
progress. The real work starts when one of these files stops being empty.

## What production-grade looks like

At small scale, the choice between layered and feature-based barely
matters — a five-route app is easy to navigate either way. The difference
shows up at the scale this project is aiming for: multiple contributors,
dozens of routes, features that get added and removed as the product
changes. A feature-based structure means a feature can be understood,
tested, and even deleted as one self-contained unit, without touching
files that belong to unrelated parts of the app. That property — being
able to reason about one feature without reading the rest of the app — is
the actual production benefit, not the folder names themselves.

## The rule to remember forever

Name folders after what the business calls the thing, not after the
pattern used to write it. If a non-technical person would say "the jobs
feature," there should be a folder called `jobs` — not pieces of it
scattered across `routes/`, `controllers/`, and `services/`.
