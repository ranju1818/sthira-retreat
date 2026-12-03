# ANĀHATA × STHIRA

Preview website for two independent practices in Malta and the retreats they are developing together:

- **Anāhata Sound**, led by George Attard: standalone sound journeys, private and group sound, sound baths and bespoke sound experiences. None of it requires yoga.
- **Sthira Yoga**, led by Ranjith: classes, private and group yoga, mindful movement and programmes.

Anāhata is named first throughout: in the wordmark, navigation, page sections, enquiry categories and copy.
- **Shared retreats and experiences**, developed by both: the three-day Malta retreat, combined yoga and sound, private and bespoke experiences, and future international retreats.

The co-branded identity is a proposal for both partners to review. It is not a confirmed legal or commercial structure, and the site says so in the footer and on `/our-story`.

## Brand architecture

Everything that names the shared venture reads from `src/content/brand.ts`: the wordmark, site name, tagline, retreat naming, the two practices and the two partner introductions.

To preview an Anāhata-led retreat identity, set `NEXT_PUBLIC_BRAND_IDENTITY=anahata` (the default is `shared`). No page needs editing. Both practices keep their own names in either mode.

The wordmark is set in type. Neither practice's real logo, photography or other brand assets are used. George's introduction is limited to facts published on anahatawithgeorge.com and is marked for his review. Anāhata with George keeps its own website and booking system: this site links to it and never embeds, copies or changes it.

**Status: preview.** The site is enquiry-first. Nothing can be booked or paid for. Retreat dates, venue, price and collaborating practitioners are proposed and are labelled as such throughout. The preview is blocked from search engines.

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript
- Tailwind CSS 4 with design tokens in `src/app/globals.css`
- Motion for React, used sparingly and disabled under `prefers-reduced-motion`
- Supabase for the database and admin authentication
- Zod for validation
- Resend for enquiry notification emails (optional)
- Playwright and axe for end-to-end and accessibility tests

## Pages

Public: `/`, `/yoga` (Sthira Yoga), `/sound` (Anāhata Sound), `/retreats`, `/retreats/malta`, `/experiences` (yoga and sound together), `/experiences/meditation`, `/our-story`, `/our-people` (wider practitioner network), `/malta`, `/private-experiences`, `/contact`, `/privacy`, `/terms`, `/credits`

Primary navigation: Home, Sound, Yoga, Retreats, Private Experiences, Our Story, Contact.

Redirects (temporary, in `next.config.ts`): `/experiences/sound` to `/sound`, `/about` to `/our-story`.

Admin (sign-in required): `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/retreats`, `/admin/experiences`, `/admin/practitioners`

## Local development

Requirements: Node 20 or newer, Docker (for the local Supabase stack).

```bash
npm install
npm run db:start          # starts Postgres, Auth and the REST API in Docker
npx supabase status       # prints the local API URL and publishable key
cp .env.example .env.local
# set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env.local from the status output
npm run dev
```

The site runs at http://localhost:3000. Without Supabase variables the public pages still render from the seed content in `src/content/seed.ts`, and every enquiry form shows a notice and cannot be sent. A visitor is never shown a success message unless the database confirmed the save.

### Create an admin

Admin access needs a Supabase Auth user whose id is listed in `public.admins`.

1. In the Supabase dashboard, open Authentication, Users, and add a user with an email and password. Public sign-up is switched off in `supabase/config.jsonc` and should stay off in the hosted project.
2. In the SQL editor, run:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'you@example.com';
```

Remove a row from `public.admins` to revoke access.

## Environment variables

See `.env.example` for the full list with comments.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | For forms and admin | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | For forms and admin | Publishable (anon) key. Server-side only |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL. Falls back to `VERCEL_URL` |
| `NEXT_PUBLIC_SITE_INDEXABLE` | No | Search engines are blocked unless this is exactly `true` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Shown on the site once confirmed |
| `NEXT_PUBLIC_INSTAGRAM_URL` | No | Shown in the footer once confirmed |
| `NEXT_PUBLIC_BRAND_IDENTITY` | No | `shared` (default) or `anahata`. See Brand architecture |
| `RESEND_API_KEY`, `ENQUIRY_FROM_EMAIL`, `ENQUIRY_NOTIFY_TO` | No | Enquiry notification emails. All three are needed |
| `ENQUIRY_NOTIFY_TO_YOGA`, `ENQUIRY_NOTIFY_TO_SOUND`, `ENQUIRY_NOTIFY_TO_SHARED` | No | Per-practice recipients. A route with none set uses `ENQUIRY_NOTIFY_TO` |
| `IP_HASH_SALT` | Recommended | Salt for hashing IP addresses used in rate limiting |

The application never uses the Supabase service-role or secret key. Do not add it.

## How enquiries work

1. A visitor fills in a form. `src/components/enquiry-form.tsx` handles loading, error and success states.
2. The server action `src/app/actions/enquiry.ts` checks a honeypot field and a minimum fill time, validates with Zod, and hashes the sender's IP address with a salt.
3. It calls the Postgres function `public.submit_enquiry`, which validates again, applies rate limits (5 per hour per address, 3 per hour per email, 120 per hour overall) and inserts the row.
4. If Resend is configured, operators get a short notification with a link to the enquiry in `/admin`. The message body is not included in the email.
5. Only then does the visitor see the success state.

### Categories and routing

| Category | Database value | Routed to |
| --- | --- | --- |
| Sthira Yoga | `private_yoga` | Sthira Yoga |
| Anāhata Sound | `sound` | Anāhata Sound |
| Yoga & Sound | `yoga_sound` | Shared |
| Malta Retreats | `retreat` | Shared |
| International Retreats | `international_retreat` | Shared |
| Private Experiences | `private_experience` | Shared |
| Partnerships | `partnership` | Shared |
| General enquiry | `general` | Shared |

Existing values kept their keys, so no stored enquiry changed. The three new values were added by `supabase/migrations/20261202043804_enquiry_categories.sql`, which only adds enum values.

Routing decides which inbox is notified. It is configured through the three `ENQUIRY_NOTIFY_TO_*` variables and is off until addresses are agreed: no address is stored in the code. Routing does not change who can sign in to `/admin`. Every admin can read every enquiry, so add George, or anyone else, to `public.admins` only once access to customer details has been agreed.

The `enquiries` table is closed to the public API. Visitors can only call `submit_enquiry`. Admins read and update enquiries through their own signed-in session, and row level security checks `public.admins` on every query.

## Admin and content

- **Enquiries:** list with status, category and practice filters, the route each enquiry belongs to, detail view, lead status (New, Contacted, Qualified, Converted, Closed), internal notes, and permanent deletion for erasure requests.
- **Retreats:** headline details, publication state (draft hides the page) and confirmation state (proposed shows a Proposed label).
- **Experiences:** titles, summaries and publication state.
- **Practitioners:** the wider practitioner network: name, role, introduction, website, approval state and whether the person is shown publicly. Anyone not approved is labelled as proposed or awaiting confirmation on the site. George and Ranjith are partners, introduced from `src/content/brand.ts`. Their rows (`founder`, `george-attard`) are kept but are not listed in the network.

Longer editorial copy (the day-by-day programme, FAQs, destination text) lives in `src/content/` and is edited in code.

## Database

Schema, policies, functions and seed rows are in `supabase/migrations/`. To apply them to a hosted project:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

`npm run db:reset` rebuilds the local database from the migrations.

## Tests and checks

```bash
npm run lint
npm run typecheck
npm run build
npm run db:start && npm run test:e2e
```

The end-to-end suite runs against a production build and the local Supabase stack. It creates its own test accounts, clears the local `enquiries` table at the start of each run, and reads local keys from `supabase status`, so no credentials are stored in the repository. Do not point it at a hosted project.

The suite has 99 passing checks across a desktop and a mobile project. Coverage: every public page (status, heading, metadata, noindex, overflow, alt text, console errors), desktop and mobile navigation, keyboard access, form validation, database persistence, spam protection, rate limiting, public API lockdown, admin authentication and authorisation, the enquiry workflow, content publishing, equal presentation of the two practices, standalone sound, redirects, category and practice filters, reduced motion, and WCAG A and AA checks with axe.

## Hosted Supabase project

A hosted project named `sthira` exists in the EU (Frankfurt, `eu-central-1`). The schema and seed content in `supabase/migrations/` are applied to it, and the migration filename matches the version recorded there.

Still to do in the Supabase dashboard:

1. Authentication, Sign In / Providers: turn off "Allow new users to sign up". Sign-ups cannot reach any data, because access depends on `public.admins`, but there is no reason to leave them open.
2. Add your admin user and insert it into `public.admins` (see "Create an admin" above).
3. Copy the project URL and the publishable key from Project Settings, API, into the Vercel Preview environment as `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

The database linter reports that `public.submit_enquiry` is a security definer function callable without signing in. That is intended: it is the only way a visitor can write, and it validates and rate limits every call.

For later schema changes, add a new file to `supabase/migrations/` and run `npx supabase link --project-ref <project-ref>` then `npx supabase db push`.

## Deployment (Vercel preview)

1. Create a new Vercel project and import this repository only. Do not reuse another project.
2. Set the production branch to `main` and deploy the feature branch as a preview.
3. Add the variables above to the **Preview** environment. Leave `NEXT_PUBLIC_SITE_INDEXABLE` unset.
4. Turn on Vercel Deployment Protection for previews if your plan includes it.
5. Do not attach a custom domain until the launch checklist is complete.

Indexing is blocked in three places while `NEXT_PUBLIC_SITE_INDEXABLE` is unset: `robots.txt`, the robots meta tag, and an `X-Robots-Tag` response header.

## Design system

- **Palette:** warm ivory, forest olive, sage, sand, terracotta and warm charcoal, defined as tokens in `globals.css`. Terracotta is the single accent.
- **Type:** Cormorant Garamond for headings, Hanken Grotesk for text. Both are self-hosted from `src/fonts` under the SIL Open Font License and loaded through `next/font/local` in `src/app/fonts.ts`, which preloads the Latin files and sizes the fallback fonts to avoid layout shift.
- **Shape:** square corners throughout.
- **Motion:** content fades up once as it enters the viewport, the hero photograph settles on load, and the experiences index cross-fades its image. Hover and press feedback stays at or under 200ms. All of it is skipped under reduced motion.
- **Components:** `src/components/ui.tsx` (buttons, links, photos, tags, FAQ), `src/components/sections.tsx` (heroes, programme, people, call to action), `src/components/enquiry-form.tsx`.

## Experience layer

The homepage is built as a short experience of a session, using Motion for React (`src/components/experience.tsx`):

- **Hero:** a 20-second looping film plays behind the headline, which rises word by word. The opening frame is served as a still first, so the page paints before the video arrives. A button pauses the film.
- **Two words:** a statement on sthira and anāhata that fills in word by word at reading pace.
- **Two practices:** an equal diptych for Anāhata Sound and Sthira Yoga.
- **One breath, or one note:** a guided breath beside a bowl you can strike. The tone is synthesised with the Web Audio API and is labelled as not being a recording of George.
- **Three days:** one pinned scene where scrolling moves through the retreat day by day.

Background videos only play while on screen. Under `prefers-reduced-motion` the videos show a still frame, the breath ring does not animate and all content is visible without scrolling effects.

## Hero film

The homepage film is a three.js scene rendered to video, not stock footage. The camera glides along a limestone path above the sea at first light, following a thread of light past four clearings: yoga, meditation, pranayama and sound. Source is in `tools/hero-loop/`.

- `world.js`: the terrain and path. The landscape repeats every 96 metres and the camera travels exactly 96 metres per loop, which is why the loop has no seam.
- `figures.js`: the people, posed with two-bone IK so limbs keep their length between postures.
- `shaders.js`: grass, sky and cloud decks, sea, and the lens pass (fisheye barrel, edge smear, bloom, grade).
- `scene.js`: assembles the scene and drives the dolly zoom. Every motion is a whole number of cycles per loop.
- `render.mjs`: steps the scene frame by frame in headless Chromium and encodes with ffmpeg.

```bash
node tools/hero-loop/render.mjs --stills 0,150,300      # check the look
node tools/hero-loop/render.mjs                         # landscape, public/media/hero-loop.mp4
node tools/hero-loop/render.mjs --w 720 --h 1280 --out public/media/hero-loop-portrait.mp4
```

A full landscape render takes about 40 minutes on four CPU cores without a GPU. The render writes a near-lossless master, so point `--out` at a scratch path and re-encode for the web: the files in `public/media` are 1280x720 at CRF 28 and 720x1280 at CRF 30. After re-rendering, export frame 0 of each cut as `hero-loop.jpg` and `hero-loop-portrait.jpg`, since the page shows that still until the video plays. To watch the scene live, serve the repository root and open `tools/hero-loop/index.html?play`.

## Imagery

All photographs are stock images from Wikimedia Commons, used for illustration. They do not show STHIRA retreats, venues, teachers or guests, and the site says so in the footer.

Most are under Creative Commons Attribution or Attribution-ShareAlike licences, which require visible credit. That credit is the public `/credits` page, generated from `src/content/images.json`. Keep that page online, and linked from the footer, for as long as these images are used. `IMAGE_CREDITS.md` holds the same record for the repository.

Licences were recorded as stated on each file's Wikimedia Commons page. Re-check them at the source, or replace the images with commissioned photography, before launch.

To change an image, replace the file in `public/images/`, update its entry in `images.json` (including `width`, `height`, `alt` and the credit fields), and update `IMAGE_CREDITS.md`.

## Decisions worth knowing

- **No service-role key.** The website only holds the publishable key. Visitors write through one database function and admins read through their own session, so a leaked server environment cannot expose enquiries.
- **Enquiry-first.** There is no payment, booking, inventory or pricing code. The data model keeps retreats, experiences and practitioners separate so those can be added later.
- **Managed content with a fallback.** Titles, summaries and states come from Supabase. If the database is unreachable, pages render from `src/content/seed.ts`.
- **Cache.** Managed content is cached and expired immediately when an admin saves. A one-minute revalidation is a safety net.
- **Unique anchor ids.** Next.js keeps recently visited pages mounted, so in-page anchors such as `#enquire-yoga` are unique across the whole site.
- **Proposed by default.** Retreats and practitioners start as proposed. Only an admin can mark them confirmed or approved.

## Before a production launch

- [ ] Agree the brand structure (shared identity or Anāhata-led) and set `NEXT_PUBLIC_BRAND_IDENTITY`, then set `isProposal` to false in `src/content/brand.ts`
- [ ] George to review and replace his introduction, and to authorise any logo, photography or recordings
- [ ] Agree enquiry routing and admin access, then set the `ENQUIRY_NOTIFY_TO_*` variables
- [ ] Confirm business facts: legal entity, data controller, contact email, social profiles
- [ ] Written approval from each named collaborator, then update their approval state in `/admin/practitioners`
- [ ] Confirm the arrangement with Surf Creative Solutions, or remove the references
- [ ] Legal review of `/privacy` and `/terms`, including package travel rules, consumer terms and insurance
- [ ] Verify practitioner qualifications and insurance
- [ ] Replace stock imagery with real, consented photography, or re-verify every licence and keep `/credits` online
- [ ] Decide data retention and record data processing agreements with Supabase, Vercel and Resend
- [ ] Decide whether the `sthira` Supabase project becomes production or stays as preview, create admin users, and turn public sign-up off
- [ ] Verify a sending domain in Resend and set the three email variables
- [ ] Set a strong `IP_HASH_SALT`
- [ ] Add a CAPTCHA such as Cloudflare Turnstile if spam appears
- [ ] Add a Content Security Policy
- [ ] Decide whether to send an automatic confirmation email to the enquirer
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain and `NEXT_PUBLIC_SITE_INDEXABLE=true` only at launch
- [ ] Run the full test suite against the production build
