# Eventra: Event Management and Registration Platform

Eventra lets organizations sign up, create events, publish a polished public landing page, collect registrations through fully custom forms, and manage every participant from one dashboard. All tickets are free, so there is no payment gateway: the focus is on data modeling, authentication, access control and a clean product experience.

Take-home assignment for Addon Shareware Private Limited, built by Khushi Tiwari.

## Table of contents

1. [Tech stack and why](#tech-stack-and-why)
2. [Feature checklist](#feature-checklist)
3. [Getting started](#getting-started)
4. [Environment variables](#environment-variables)
5. [Database schema](#database-schema)
6. [Test credentials](#test-credentials)
7. [Suggested demo walkthrough](#suggested-demo-walkthrough)
8. [Security decisions](#security-decisions)
9. [Capacity and concurrency](#capacity-and-concurrency)
10. [Email behavior](#email-behavior)
11. [Known issues and limitations](#known-issues-and-limitations)
12. [Assumptions](#assumptions)
13. [Project structure](#project-structure)
14. [Deployment](#deployment)

## Tech stack and why

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Server components keep data loading simple, server actions keep mutations type-safe without a separate REST layer, and one codebase serves the public pages and the organizer dashboard. |
| Database | PostgreSQL hosted on Neon | The data is relational (events, sections, form fields, tickets, registrations, answers), so Postgres fits naturally. Neon gives serverless Postgres with a pooled connection string and a free tier. |
| ORM | Prisma 6 | Type-safe queries, the schema is readable code, and migrations can be replayed with one command. |
| Authentication | Custom: Argon2id hashing with @node-rs/argon2 and database-backed sessions in HTTP-only cookies | The assignment asks for custom auth. Sessions are revocable on the server and the cookie is not readable from JavaScript. |
| Validation | Zod + react-hook-form | One schema per form. The same Zod schema validates in the browser (resolver) and again on the server inside the action, so rules can never be bypassed from the client. |
| Styling | Tailwind CSS 4 with a small token layer | Utilities keep styling local, and the brand palette (indigo, violet, midnight navy) is defined once as design tokens. |
| Icons and charts | lucide-react, recharts, qrcode | Small focused libraries instead of one heavy kit. Recharts powers the daily registrations chart, qrcode generates the ticket QR. |
| File storage | Cloudinary | Free tier, uploads happen server-side with the API secret, and the database stores CDN URLs. |
| Email | Resend | Simple API for transactional email. The default sandbox sender works without owning a domain. |

## Feature checklist

| Module | Status | Notes |
| --- | --- | --- |
| 1. Organization registration and auth | Done | Sign up with name, email, phone, password, logo and description. Login, logout, DB-backed sessions. Every organizer query is scoped to the owning organization on the server. |
| 2. Organization dashboard | Done | Total events, active events, total registrations, upcoming and past events, five most recent registrations, quick create action. |
| 3. Event creation | Done | Name, description, category, date, start and end time, venue or online meeting link, organizer and contact details, banner and logo uploads to Cloudinary. |
| 4. Landing page builder | Done | Two hero templates (Classic and Modern Split), editable hero title, subtitle and highlights, promo video link, two theme colors, three font options, nine section types (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact, Gallery, Custom), add, edit, delete, show or hide and reorder sections with up and down buttons, live preview before publishing. |
| 5. Dynamic registration form builder | Done | Nine field types (short text, long text, email, phone, number, dropdown, radio, checkbox, date), required or optional per field, custom options for choice fields, add, edit, delete and reorder. Full Name and Email are system fields that cannot be deleted. |
| 6. Ticket categories and capacity | Done | Multiple categories with per-category capacity, optional event-wide limit, registration start and end window, remaining seats shown publicly, automatic stop when full or past the deadline. |
| 7. Publishing and public link | Done | Readable slug such as /event/technova-techfest-2027, works without login, publish, unpublish and close registrations toggles. |
| 8. Participant registration | Done | All custom answers saved, unique registration code like REG-4X5X2PJP, ticket category stored, confirmation page with downloadable QR ticket, confirmation email via Resend that never blocks the registration. |
| 9. Event management dashboard | Done | Per-event stats, per-category fill, seats remaining, daily registrations chart, participant table with search by name, email or phone, filter by ticket category and date, CSV export including custom field answers, and event actions (edit, publish, unpublish, close registrations, cancel, delete). |
| 10. Admin panel (bonus) | Done | Platform stats, all organizations with activate or deactivate, all events with takedown, admin login separated from organizer login. |
| 11. UI/UX | Done | Responsive on mobile, tablet and desktop, client and server validation, loading states on submit buttons, empty states everywhere, clear error messages. |

Bonus items implemented: admin panel, QR ticket with download, registrations over time chart, two landing templates, promotional video link on the landing page, gallery section.

## Getting started

Prerequisites: Node.js 20 or newer and npm.

```bash
# 1. Install dependencies
npm install

# 2. Create your env file from the template and fill in the values
cp .env.example .env

# 3. Create the database tables (uses DIRECT_URL for migrations)
npx prisma migrate deploy

# 4. Optional but recommended: create the platform admin account
npm run create-admin -- admin@yourdomain.com YourPassword123 "Platform Admin"

# 5. Start the dev server
npm run dev
```

Open http://localhost:3000. Sign up as an organization, create an event, and the public link appears as soon as you publish.

Other scripts:

```bash
npm run build        # production build
npm run start        # run the production build
npm run lint         # eslint across the project
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Pooled PostgreSQL connection string used by the app at runtime. |
| DIRECT_URL | Direct (non-pooled) PostgreSQL connection used by Prisma migrations. |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud for image uploads. |
| CLOUDINARY_API_KEY | Cloudinary API key. |
| CLOUDINARY_API_SECRET | Cloudinary API secret. |
| RESEND_API_KEY | Resend API key for confirmation emails. |
| RESEND_FROM | Sender address for emails. Defaults to the Resend sandbox sender. |
| APP_URL | Public base URL used in confirmation email links, for example http://localhost:3000. |

## Database schema

Eleven tables model the domain. The full Prisma schema lives in prisma/schema.prisma.

```mermaid
erDiagram
    User {
        string id PK
        string name
        string email UK
        string passwordHash
        enum role
        datetime createdAt
    }
    Organization {
        string id PK
        string name
        string email UK
        string phone
        string logoUrl
        boolean isActive
        datetime createdAt
    }
    OrganizationMembership {
        string id PK
        string userId FK
        string organizationId FK
        enum role
    }
    Session {
        string id PK
        string token UK
        string userId FK
        datetime expiresAt
    }
    Event {
        string id PK
        string organizationId FK
        string name
        string slug UK
        string description
        string category
        datetime eventDate
        string startTime
        string endTime
        boolean isOnline
        string venue
        string bannerUrl
        string logoUrl
        enum status
        boolean registrationsOpen
        datetime registrationStart
        datetime registrationEnd
        int maxCapacity
        int registrationCount
        json landingConfig
        datetime publishedAt
    }
    EventSection {
        string id PK
        string eventId FK
        enum type
        string title
        json content
        int position
        boolean isVisible
    }
    RegistrationField {
        string id PK
        string eventId FK
        string label
        enum type
        boolean required
        string options
        int position
        boolean isSystem
    }
    TicketCategory {
        string id PK
        string eventId FK
        string name
        string description
        int capacity
        int bookedCount
    }
    Registration {
        string id PK
        string code UK
        string eventId FK
        string ticketCategoryId FK
        string name
        string email
        string phone
        datetime emailSentAt
        datetime createdAt
    }
    RegistrationAnswer {
        string id PK
        string registrationId FK
        string fieldId FK
        string value
    }
    User ||--o{ Session : has
    User ||--o{ OrganizationMembership : joins
    Organization ||--o{ OrganizationMembership : has
    Organization ||--o{ Event : owns
    Event ||--o{ EventSection : has
    Event ||--o{ RegistrationField : has
    Event ||--o{ TicketCategory : has
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : groups
    Registration ||--o{ RegistrationAnswer : stores
    RegistrationField ||--o{ RegistrationAnswer : answered_by
```

Design notes:

- Registration stores name, email and phone as columns (indexed for search and CSV) while every custom answer goes to RegistrationAnswer, one row per field. This keeps the participant table fast and the form fully dynamic.
- TicketCategory.bookedCount and Event.registrationCount are denormalized counters updated atomically inside the registration transaction, so seat checks never need to count all rows.
- The unique constraint on (eventId, email) prevents duplicate registrations per event at the database level, even under concurrent submissions.
- Event.landingConfig holds the hero template, colors, font, highlights and promo video as JSON, separate from the ordered EventSection rows.
- OrganizationMembership exists so multiple users could join one organization later. Signup creates the first user as OWNER.

## Test credentials

Three accounts are pre-seeded in the included database for review.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Organization | contact@technova.edu | SecurePass123 | Technova College of Engineering, owns the published demo event below. |
| Organization | events@riverside.org | Riverside123 | Riverside Cultural Society, empty account, useful for testing data isolation. |
| Platform admin | admin@eventra.test | AdminPass123 | Full admin panel access. |

Demo event already published: http://localhost:3000/event/technova-techfest-2027 (visible after running the app locally).

## Suggested demo walkthrough

A five minute flow that exercises every core module:

1. Log in as contact@technova.edu and land on the dashboard with live stats.
2. Create Event: fill basics, date and time, venue, contact details, upload a banner from Landing Page and Tickets tabs, publish the event, open the public link in an incognito window, pick a ticket, fill the form and submit, see the confirmation page and QR ticket.
3. Back in the dashboard: open the event, watch the counters and chart update, search the participant, export the CSV.
4. Log in as admin@eventra.test to show the admin panel, deactivate and reactivate the second organization.

## Security decisions

- Passwords are hashed with Argon2id (19456 KiB memory, time cost 2, parallelism 1) via @node-rs/argon2. Plaintext never leaves the hash function.
- Sessions are random 32-byte tokens stored in the database and sent as an HTTP-only, sameSite=Lax cookie. Cookie flag `secure` is enabled automatically in production. Logout deletes the row, so a stolen cookie dies with the session.
- Every dashboard action loads the event through getOwnedEvent, which joins through the membership table and only returns the event if the signed-in organization owns it. A signed-in organizer from another organization gets a redirect or a 404 even if they know the target event id. Verified by test: a second organization cannot open the first organization's event pages and the CSV export route returns 404 for them.
- The admin panel calls requireAdmin on the server for every action and page render.
- All mutations validate input with Zod on the server, including dynamic form answers, which are checked against the field definitions stored in the database (type, required, allowed options), not against anything the client sends.
- The upload endpoint requires a signed-in organizer, whitelists folders, and rejects files over 5 MB or non-image MIME types before they reach Cloudinary.
- Secrets live only in .env, which is gitignored. The repository ships .env.example instead.

## Capacity and concurrency

Overbooking is prevented in the registration transaction with conditional atomic updates instead of read-then-write checks:

```sql
UPDATE "TicketCategory" SET "bookedCount" = "bookedCount" + 1
WHERE "id" = $1 AND "bookedCount" < "capacity"
```

The same pattern guards the event-wide limit. If either update affects zero rows, the transaction rolls back and the participant sees a clear "seats were just taken" message. Two people submitting the last seat at the same moment cannot both win, because the row-level condition serializes them. Registration codes are generated with a retry loop around the unique constraint.

## Email behavior

- Confirmation emails are sent through Resend after the registration transaction commits.
- Email failure never blocks a registration. The outcome is recorded on the row (emailSentAt stays null on failure), and the participant still gets the on-screen confirmation with the QR ticket.
- The included API key uses the Resend sandbox sender, which can only deliver to the Resend account owner's own address. Registering with any other address succeeds and simply skips the email. To send to any participant, verify a domain at resend.com/domains and set RESEND_FROM to an address on that domain.

## Known issues and limitations

- Resend sandbox delivery restriction described above. Everything else in the email path is verified working.
- Remaining seats on the public page are a snapshot at render time. If a category fills up while someone has the page open, the server still rejects their submission with a friendly message, so no data corruption is possible, only a late notification.
- The landing page builder reorders with up and down buttons. Drag and drop was considered and skipped in favor of something a fresher can explain line by line.
- File upload as a form field type (bonus) was skipped to keep the answer storage simple; the nine required types are all implemented.

## Assumptions

- One registration per email per event. Enforced by a unique constraint, with a friendly error message.
- Every registration form includes Full Name and Email as undeletable system fields, because a confirmation email and a searchable participant list need them. Organizers add any other fields they want.
- maxCapacity 0 means no event-wide limit. Ticket categories still have their own capacity.
- The public slug is generated from the event name and can be edited in the event form.
- Admin accounts are created with npm run create-admin, not through the public UI. This keeps the signup page single-purpose.
- Ticket categories cannot be deleted once someone registered in them (the booking history depends on the row), but their capacity can be edited.

## Project structure

```
prisma/                      schema and migrations
scripts/create-admin.mjs     admin account seeding
src/app/                     routes (App Router)
  page.tsx                   marketing home
  login, signup              auth pages
  dashboard/                 organizer area (overview, events, builders, profile)
  admin/                     platform admin area
  event/[slug]/              public landing page and ticket page
  api/upload                 authenticated image upload endpoint
src/actions/                 server actions (auth, events, landing, form, tickets, registration, admin)
src/components/              UI kit, builders, dashboard and landing components
src/lib/                     prisma client, auth, validation, registration logic, email, cloudinary, csv
```

## Deployment

The app is a standard Next.js project and deploys cleanly to Vercel with a Neon database:

1. Push the repository to GitHub.
2. Create a project on vercel.com and import the repository.
3. Add the environment variables from the table above. Point DATABASE_URL to the Neon pooled connection and DIRECT_URL to the direct connection. Set APP_URL to the deployment URL.
4. Run `npx prisma migrate deploy` once against the production database (locally with DIRECT_URL, or from a CI step).
5. Deploy. Migrations are idempotent, and the app builds with `npm run build`.
