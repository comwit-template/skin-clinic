---
name: open-clinic
description: Turn the sample skin clinic site into the owner's own booking site. Fits the name, wordmark, colors, copy, treatments, doctors, weekly timetable, contact details, tab titles and share image to the clinic, connects database and storage, copies the doctors, timetables, booking questions, clinic details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their clinic details, asks to fit the site to their clinic, connect a database or storage ("DB 연동해줘"), receive real bookings, edit doctors, hours, treatments or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the clinic

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-clinic`, and
booking requests stay in their own browser. This skill makes that sample the owner's
clinic, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with clinic details, or "우리 병원에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:clinic` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-clinic/items.ts`. Note what is filled in, what is blank and what still
   says 벨룸, VELLUM or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark, each doctor's working days and hours and the
   treatments they see, lunch, closed days, how long each treatment takes, non-insured fees,
   side effects to state, map link, owner, business number and clinic licence number, a logo
   and photos if they have any, bookings already taken elsewhere, and the admin email and
   password (step 9). Do not ask again for what was given. If the owner says to decide or
   leaves something open, keep the sample there and list it at the end. Keep working on what
   is already known.
3. **Fit the site to the clinic.** Change every place in the table below, then open the
   home, `/treatments`, `/doctors`, `/space`, `/reserve` and `/location` at 1440px and 390px.
   `grep -rniE "벨룸|vellum" src public docs/brand` must find only the `.vellum` paper style
   and the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the clinic.** Run `pnpm seed:clinic`. It uploads the photos and registers the
   doctors, timetables, booking questions and clinic details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, leave and
   conferences in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that lunch, a closed day and a doctor's day
   off offer no times. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the clinic

Use only what the owner gave. Never invent qualifications, years, reviews, awards,
equipment or results; leave out what is unknown and list it at the end. Follow the medical
advertising rules in `AGENTS.md` even when the owner's own text breaks them, and tell them
which sentence you changed.

| What | Where |
| --- | --- |
| Wordmark, Korean name, first-screen text, contact, address, business and licence numbers | `clinic` in `src/lib/sample-clinic/items.ts`. Header, footer and the guide screens follow it. The large name on the first screen fits about six capital letters; for a longer one lower the `cqw` sizes in `src/services/app/page/home/hero.tsx` |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Opening hours, lunch, closed days | `hours` in `items.ts`. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year |
| Interval, clean-up time, notice, months ahead | `booking` in the same object. Times and lengths are multiples of 10 minutes |
| Treatments and their length, side effects, fees | `treatments` and `fees`. Replace the sample ones; do not mix them with real ones |
| Concerns | `concerns`, each pointing at `treatmentIds` in the order to show |
| Doctors, their hours and treatments | `doctors` in the same file. `week({ 1: [at(10), at(19)] })` means Mondays 10:00 to 19:00; a missing day is off. Lunch and closed days are removed automatically |
| What visitors are asked | `questions` in the same file |
| Map | A drawing of no real place. Replace `map`, or move the pin (`x`, `y` in percent) and add `mapUrl` |
| Words such as 의사, 진료, 고민 for another trade | `grep -rn "의사\|진료\|고민" src/services src/app` |
| Colors | The `:root` block under "벨룸 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Wordmark font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-serif` |
| Photos | `public/clinic/`, with a 640px copy named `-s`. Keep each place's ratio: first screen and doctors 2:3, treatments and phone concern photos 4:5, wide concern and room photos 3:2. The first screen, concerns and the corridor have a separate phone photo (`-m`) so faces are not cut. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. Do not use a patient's photo without written consent |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:clinic` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "병원 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: doctors, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the clinic's hours and closed days, the doctor's timetable, 시간 막기, the length of the treatment, then the notice time. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, qualifications and fees the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  leave and bookings taken by phone, 의료진과 시간표, 병원 정보 for hours, closed days,
  treatments and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  visitor. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names, phone numbers and health notes are kept until the owner deletes them. The consent
  text promises one year, so delete old bookings with 개인정보까지 완전히 지우기.
- Medical advertising is the clinic's responsibility. Ask them to read every text once more
  before opening.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-clinic` to change a live site. Use the admin.
- Do not delete `src/lib/sample-clinic` or `public/clinic`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
