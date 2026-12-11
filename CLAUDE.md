# HelixEd Sanity Studio: orientation for Claude Code

Sanity Studio for project **`snhw886v`**, dataset `production`, deployed at
https://helix-ed.sanity.studio/ (`studioHost: helix-ed`). Schemas live in
`schemaTypes/`. Repo: Helix-Ed/Helix-Ed-SanityIO (remote `origin`).

Readers of this data:
- HelixEd site: Stringatlas/Helix-Ed `main`, local `~/Helix-Ed`.
- BioBrawl site team section: Stringatlas/Helix-Ed `biobrawl`, local
  `~/Helix-Ed-biobrawl` (`src/lib/team.ts`).
- The BioBrawl competition content (events, results) is a separate Studio,
  `~/BioBrawl-SanityIO` (project `j0eueaqb`). The scoring app
  (`~/biobrawl-scoring`) is unrelated.

## Token spend: delegate to cheaper subagents

Keep the main session for schema design, data decisions and final review.
- **haiku-worker**: mechanical work. Reading schemas and reporting,
  running `npx tsc --noEmit` / `npx sanity build` and reporting, git
  housekeeping, read-only GROQ queries.
- **sonnet-worker**: a scoped schema or website change from a clear spec
  (e.g. the site-side half of a new field).
- Give each worker its folder, branch, files and acceptance check; review the
  diff yourself. Never delegate a production data write: dry run and
  user approval stay in the main session.
- Tiny edits: do them directly.

## Workflow

1. Branch from `main`; never commit to `main`. PR to Helix-Ed/Helix-Ed-SanityIO.
2. Check: `npx tsc --noEmit -p .` and `npx sanity build --yes`.
3. After merge: `git switch main && git pull && npx sanity deploy -y`.
   Editors with an open Studio tab must reload to get the new schema.
4. Rename a document *type* only with a data migration; prefer changing its
   `title`. (`instructor` is titled "Team Member"; `biobrawlRole` is "Role".)

**Rollout order for a field change:** add the field (optional) → backfill
data → ship website code that reads it (with a fallback for missing values) →
deploy Studio → only then remove old fields, after confirming the **deployed**
site bundles no longer read them.

## Team member model (`schemaTypes/instructorType.ts`)

- `roles`: references to Role docs; any number, none by default. Titles
  `Teacher`, `TA`, `Good Kitty` (the mascot) are special-cased by the
  websites, so don't rename them without a website change shipped first.
  School, subjects and bio are required only for Teacher/TA (async lookup).
- `orgs`: `helixed` / `biobrawl` checkboxes. Decide which site shows them;
  optional, so nothing blocks publishing.
- Role `showOnBiobrawl` ("BioBrawl group"): BioBrawl site group headings.
- `officer`, `pastMember`: booleans.
- Only `name` and `image` are strictly required.

## Production data

`migrations/` holds `npx sanity exec <file> --with-user-token` scripts.
Every write script **dry-runs by default** and writes only with `-- --apply`.
Show the user the dry run; apply only with their explicit OK; verify with a
read-back query afterwards (`npx sanity documents query '<GROQ>' --api-version 2024-01-01`).
The CLI is logged in on the founder's machine; never print tokens.
