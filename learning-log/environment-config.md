# Validating environment variables with Zod

## Why this came up

The app needs different settings depending on where it runs: a local
Postgres address on a laptop, a different one in production, a port
number, a `NODE_ENV` switch. The easy, wrong way to handle this is to read
`process.env.WHATEVER` directly wherever it's needed and hope it's set
correctly. That works right up until someone forgets to set a variable,
or misspells one, and the app fails three files deep in a way that has
nothing to do with the actual missing setting.

Instead, this project validates every environment variable once, in one
place, before the app is allowed to start.

## What was actually built

`server/src/shared/config.ts`:

```ts
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]),
    DATABASE_URL: z.string().url(),
    REDIS_URL: z.string().url(),
    PORT: z.coerce.number().int().positive().default(3000)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const config = parsed.data;
```

`server/.env.example` documents which variables exist, with placeholder
values, without leaking real secrets into git. `server.ts` and `app.ts`
both import `config` from this file rather than touching `process.env`
directly.

## The mental model worth keeping

Think of `config.ts` as a bouncer standing at the single door into the
app. Nothing gets treated as "the app's settings" unless it matches an
exact guest list — right types, right shape, sensible defaults where
they're allowed. Every other file in the codebase talks to the bouncer's
decision — the `config` object — never to the raw, unchecked `process.env`
directly.

The payoff of this is where the failure happens, not whether it happens.
A missing or malformed `DATABASE_URL` is now caught in one place, at
startup, with a message that says exactly which field was wrong — instead
of surfacing as a confusing crash inside a database driver, at 2am, three
calls deep, the first time some code path actually tries to use it.

`safeParse` instead of `parse` is what makes this a deliberate decision
rather than an accident: `parse` throws, and an uncaught exception would
just crash with a raw stack trace. `safeParse` returns a result to inspect
manually, which is what makes it possible to log a clear, structured error
and exit on purpose.

## Two things worth noticing, not fixing yet

**Two mechanisms are loading `.env` at once.** `config.ts` imports
`dotenv/config`, and the `dev` script in `package.json` was changed to
`tsx watch --env-file=.env src/server.ts`. Both do the same job — reading
a `.env` file into `process.env` — through two different mechanisms: the
long-standing `dotenv` package, and Node's newer, built-in `--env-file`
flag. Right now both are active in development, which is redundant but
harmless. It's worth noticing that the `start` script used for production
(`node dist/server.js`) has no `--env-file` flag — so in production, only
`dotenv/config` is actually doing the loading. That split might be fine to
keep on purpose, since production environments are typically configured
through real environment variables rather than a `.env` file anyway — but
it should end up being a decision that was made, not a detail that
happened by accident and was never revisited.

**`JWT_SECRET` is documented but not validated.** `.env.example` lists
`JWT_SECRET`, but `envSchema` doesn't include it. That means `config`
today has no `JWT_SECRET` field at all, even though the `.env` file
defines one. This isn't a live bug — nothing reads it yet, since
`auth.routes.ts` is still empty — but it is exactly the kind of gap that
turns into a production incident: the moment auth code gets written, it
would be easy to reach for `process.env.JWT_SECRET` directly out of habit,
skipping the bouncer entirely, and losing every guarantee this file exists
to provide. The rule going forward: add a variable to `envSchema` in the
same commit that starts using it, before the first line of code that reads
it.

## What production-grade looks like

This pattern — validate every setting once, at startup, into a single
typed object, and crash loudly and immediately if something is wrong — is
exactly what production systems do, sometimes with heavier tooling around
it. The instinct being trained here is "fail fast and readably" instead of
"fail late and mysteriously." That instinct is the actual production
skill. Zod is just today's tool for it.

## The rule to remember forever

An environment variable the code depends on, that the schema doesn't
check for, is a bug waiting for the one deploy where somebody forgot to
set it.
