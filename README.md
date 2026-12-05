# Academic Pavilion · Institution Portal + University Website + Website Studio

React + TypeScript (Vite). Built from the Institution screens in the design pack
(Overview, Student detail, Graduation & NYSC, Integrations, Roles & permissions, mobile Overview).

## Run
```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
```

## What is in here
| Area | Address | Notes |
|---|---|---|
| **Public university website** | `/`, `/about`, `/programmes`, `/admissions`, `/discoveries`, `/contact` + any page you create | Renders the *published* site. "Portal sign-in" goes to `/login`. |
| **Sign in** | `/login` | Role comes from the account, never a selector. Demo mode: any email + 6+ char password. An address containing `student` signs in as the sample student; anything else is an institution admin. |
| **Account recovery** | `/recover` | Email/SMS code → six-digit verify → new password rules. Demo code: `482169`. |
| **Institution onboarding** | `/onboarding` | Public request form with post-submission feedback state. |
| **Institution portal (staff)** | `/portal/*` | Overview, Students (registry), Graduation & NYSC, Integrations, Users & permissions, every other sidebar page. |
| **Subscription** | `/portal/subscription`, `/review`, `/percentage` | Fixed plans, review + request activation, percentage-based estimate (single-band rule). |
| **Website studio** | `/portal/studio` | Pages · Appearance · Site settings; visual editor at `/portal/studio/edit/:pageId`; draft preview at `/portal/studio/preview/:pageId`. |
| **Student portal** | `/student/*` | Overview, Registration (+review), Results, Transcripts (+new request), School fees (ledger → pay → confirming → trace → receipt), NYSC eligibility, Resources & news (+lesson page), Nigerian scholars, Profile. |

Staff are kept out of `/student` and students out of `/portal` (the guard redirects to the right workspace).

Drafts and published versions are separate: visitors only ever see what you *Review & publish*.

## Connecting the real API
Dashboard data goes through **`src/api/institution.ts`**, website data through **`src/api/site.ts`**, sign-in through **`src/api/auth.ts`**.
1. In `.env` set `VITE_API_BASE_URL=https://your-api/v1` and `VITE_USE_MOCKS=false`.
2. Check the paths in `src/api/endpoints.ts` match your backend.
3. Response shapes are the interfaces in `src/api/types.ts`. If your payload differs, map it inside
   `institution.ts` — no page needs to change.
4. Call `setAuthToken(token)` (from `src/api/client.ts`) after login; it is sent as a Bearer token.

Mutations already wired: refer record correction, upload / submit NYSC list, save integration draft,
request access change, invite user. CSV exports (department report, student list, NYSC template) are generated client-side.

## Structure
```
src/api/         client, endpoints, types, mock data, service functions
src/components/  Shell (sidebar + mobile nav), Icon, ui (Card, Badge, Modal, Tabs, Toast…)
src/pages/       one file per screen
src/hooks/       useResource (loading/error/reload), useMediaQuery, useDebounced
src/lib/         router (History API, no extra dependency), nav config
src/styles/      global.css
```

## Website studio contract (when the backend is ready)
In mock mode the whole site (draft + published) is stored in the browser's localStorage so everything works offline.
With `VITE_USE_MOCKS=false` the studio calls:
```
GET  /site               -> { draft: SiteDoc, published: SiteDoc, history: PublishRecord[] }
PUT  /site/draft         <- SiteDoc
POST /site/publish       <- { pageIds: string[], includeAppearance: boolean } -> same shape as GET /site
GET  /public/site        -> SiteDoc          (published site, no auth — used by the public website + login page)
POST /public/enquiries   <- { name, email, topic, message }
POST /auth/login         <- { email, password } -> { token, user: { name, email, role, institution } }
```
Types live in `src/site/types.ts`. Uploaded images are stored as compressed data URLs inside the document; for production,
upload them to file storage and save the URL instead (change `ImageField`'s `onChange` in `src/studio/Fields.tsx`).

## Customising the website
* Colours, logo, fonts, button corners: **Studio → Appearance** (5 ready-made themes or your own hex colours).
* New kinds of section: add an entry to `src/site/registry.ts` (fields + defaults) and a renderer in `src/site/SiteView.tsx`.
* Headings default to Outfit. Lora, Playfair Display and Merriweather are available in Appearance → Headings.

## Student portal contract (when the backend is ready)
All calls live in `src/api/student.ts` (paths in `src/api/endpoints.ts`). Demo mode keeps course selections, transcript drafts,
the fee-transfer state, bookmarks and preferences in localStorage. In the demo the *second* "Check status" simulates the bank confirmation.
Payments, balances and receipts must come from the server — the UI never marks a payment as confirmed by itself.

## Images
Website defaults and the scholars directory use the photos extracted from the design pack in `public/images/`. Replace any of them from
Studio (website) or by swapping the files.
