# Working on Dockside

@AGENTS.md

One shared core for member-run boat clubs; each club brings its own look. What is built, what is verified and what is not: `README.md`. Read it before changing anything.

## One controller (Avi, Dec 1)

- One session orchestrates all Dockside work (the "Dockside manager", the controller), the same way the Ritual and Forge managers do.
- Each work stream is its own cloud session that Avi can open and talk to, not a hidden helper: titled "Dockside: <what> (<Mon D>)", tagged `dockside`, started from the working branch in the Dockside environment, with the manager as its parent.
- A thread sends its design to the manager before building. The manager flags anything that adds a screen, step, setting, choice or a second home for something, and puts the trade-off to Avi as a pick-one question with the simpler option first.
- A thread merges its finished work into the working branch, resolving conflicts with work already there, and tells the manager what it pushed and what it verified. When two threads decided the same thing differently, the manager puts it to Avi as one question.
- Auditors only audit: no edits, no commits. They report with severity, file and line, evidence and a concrete fix. The manager merges reports into one ranked list.
- The working branch is `claude/sharp-franklin-397sj9` until Avi names another. Vercel builds only `main` and the working branch (`vercel.json`, Avi, Dec 1); other `claude/*` branches never deploy, so pushing to them costs nothing.

## Pushing and merging

- Each session works on the branch it was given and pushes there as often as needed.
- Nothing merges into `main` without Avi saying "Merge". `main` is what the hosted demo builds from.
- One queue: sessions do not each open their own PR into `main`. Finished work goes to the controller, which gathers it into one PR per batch and gives Avi one short test list: each check as a step, with the screen and what he should see.
- Before that PR: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, then `node scripts/e2e.mjs` against the running app. Say plainly which of these ran and which did not.

## Talking with Avi

- Every decision Avi needs to make goes in a pick-one question (AskUserQuestion), recommended option first. Never bury a decision in a long message.
- A decision about what a screen looks like or how a flow works comes with drawn versions side by side first (an Artifact page): the before, then each option, for each seat where they differ (visitor, member, officer).
- Keep messages short: what was done, then the question.
- Push back. Don't assume Avi's questions or pushbacks are good ideas. Say when something is wrong or there is a better way, and offer the alternative.
- Never use em dashes, in messages, copy, comments or commits.

## Simple on the front, smart underneath

- The audience is boat club members and volunteer officers, many older, mostly on phones. Screens stay plain and legible. Any cleverness lives in the backend, never in what a person sees or has to decide.
- No bloat: no new screen, section, setting, prompt, step or choice unless it removes more than it adds. Prefer folding into an existing home over adding a door.
- Before a new feature, screen or way in, look at the app as a whole: where does this already live, under what name, and what should be folded so there is still one home and one name per thing.
- Test on real-looking data, from every seat, in both demo clubs.

## One core, many looks

- Nothing in `app/[club]` or `components` knows which club it is drawing. No club names, slugs or club-specific branches in shared code.
- A look changes at one of three levels only: tokens in `clubs.theme` (`lib/core/theme.ts`), a skin block in `app/skins.css`, or a separate front end on `/api/v1/[club]/this-week`.
- A design change is checked in both demo clubs (`mrbyc`, look `harbour`; `harbor-point`, look `ensign`), in all three looks (Harbour, Evening, Ensign), phone and desktop.

## Club separation and data safety

- Every club table carries `club_id` and has a row rule. All club reads and writes go through `withClub()` in `lib/db/index.ts`. Never query club data around it.
- A new table gets `club_id`, a row rule, and a case in the cross-club tests in `tests/core.test.ts`, in the same change.
- Schema changes only add (new columns, new tables). Merging, renaming or dropping a table or column needs a backup, a migration tested on a copy, and Avi's answer to its own question first.
- Demo mode shows sign-in codes on screen. Never load real members into a demo-mode site, and never put real member details in seeds, tests, screenshots or commits.
- Personal links (`/[club]/w/[token]`) stay read-only and never show contact details.

## Run it here

Needs Node 22 and Postgres 16. `.env` needs `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, `DEMO_MODE=true`.

```
npm ci
npm run db:migrate && npm run db:seed
npm run build && npm start      # http://localhost:3000
```

Demo sign-ins and the personal link example are in `README.md`. The tests need their own `dockside_test` database (`TEST_DATABASE_URL`).
