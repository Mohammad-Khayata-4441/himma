# Himma — Implementation Plan (Execution Phase)

> **Current State:** Backend (13 modules) complete and compiling. Frontend phases 1-5 mostly complete, phase 6 partial. Both builds pass. Database migration and seed NOT yet run (need PostgreSQL). Remaining work: initiative creation page, participant management, resource planning, moderation queue, user/authority detail pages, settings page, full explore map, photo upload, accessibility pass, performance optimization.
> 
> **Goal:** Transform the placeholder frontend into the Himma civic operations platform with full backend integration, RTL Arabic UI, and all user journeys from the master plan.

---

## PHASE 0 — Backend Finalization (Prerequisites)

**Goal:** Get the backend running with a real database so frontend can be tested against live APIs.

### 0.1 Database Migration
- [ ] Ensure PostgreSQL is running with `himma_dev` database
- [ ] Run `pnpm db:migrate:dev` to create all tables from Prisma schema
- [ ] Run `pnpm db:seed` to populate cities, neighborhoods, resources, currencies
- [ ] Verify seed data: `pnpm db:studio` to inspect tables

### 0.2 Backend Smoke Test
- [ ] Start API: `pnpm dev`
- [ ] Test public endpoints: `GET /api/v1/locations/cities`, `GET /api/v1/resources`
- [ ] Test auth flow: register → login → refresh → logout
- [ ] Verify Swagger docs at `/docs` are complete and accurate

### 0.3 CORS & Origin Config
- [x] Ensure CORS allows `http://localhost:5173` (Vite dev server)
- [x] Verify `configuration.ts` has frontend origin in allowed origins list

**Estimated effort:** 1-2 hours

---

## PHASE 1 — Frontend Foundation

**Goal:** Rebrand from Donezo to Himma, set up RTL/Arabic, API client, auth infrastructure, and layout shells.

### 1.1 Rebrand & RTL Setup
- [x] Rename app from "Donezo" to "Himma" / "همة" everywhere
  - `app-sidebar.tsx`: logo text, sidebar header
  - `index.html`: title, meta tags
  - `package.json`: name field
- [x] Set `dir="rtl"` and `lang="ar"` on `<html>` in `index.html`
- [x] Install Arabic font: `@fontsource-variable/ibm-plex-arabic` or `@fontsource/noto-kufi-arabic`
- [x] Add font to CSS: set as default `font-family` in `index.css`
- [x] Configure Tailwind for RTL: use logical properties (`ms-`, `me-`, `ps-`, `pe-`) instead of `ml-`, `mr-`, `pl-`, `pr-`)
- [x] Update sidebar layout for RTL: logo on right, items flow right-to-left, active indicator on right edge

### 1.2 i18n Setup (i18next)
- [x] Install: `i18next`, `react-i18next`, `i18next-browser-languagedetector`
- [x] Create `src/lib/i18n.ts` with Arabic as default language
- [x] Create `src/locales/ar/translation.json` with all static Arabic strings
- [x] Wrap app root with `I18nextProvider`
- [x] Create `useTranslation` hook wrapper for convenience
- [x] Migrate all hardcoded English strings in existing components to i18n keys

### 1.3 API Client & TanStack Query
- [x] Install: `axios` (or use native `fetch` wrapper)
- [x] Create `src/lib/api-client.ts`:
  - Base URL from env (`VITE_API_URL`)
  - Request interceptor: attach JWT from localStorage/cookie
  - Response interceptor: handle 401 → redirect to login, 403 → show error
  - Typed response wrapper: `{ data, meta?, error? }`
- [x] Create `src/lib/query-client.ts`:
  - TanStack Query client with default stale times per entity type
  - Retry logic: 0 retries for 4xx, 1 retry for 5xx
- [x] Create `src/lib/auth-utils.ts`:
  - `getToken()`, `setToken()`, `clearToken()` helpers
  - `isAuthenticated()` check
- [x] Wrap `App.tsx` with `QueryClientProvider`

### 1.4 Auth Screens
- [x] Create `src/features/auth/` folder with:
  - `api.ts` — `login()`, `register()`, `refreshToken()` API calls
  - `schemas.ts` — Zod validation schemas for login/register forms
  - `hooks.ts` — `useLogin()`, `useRegister()` mutations
- [x] Create route `src/routes/_auth/login.tsx`:
  - Email + password form with react-hook-form + Zod
  - RTL-aligned, Arabic labels, validation messages
  - On success: store token, redirect to dashboard
  - Error handling: show Arabic error message
- [x] Create route `src/routes/_auth/register.tsx`:
  - Full name, email, password, phone, city, neighborhood
  - City/neighborhood cascading dropdowns (load cities on mount, neighborhoods on city change)
  - Terms checkbox
  - On success: auto-login or redirect to login
- [x] Create route `src/routes/_auth.tsx` (auth layout):
  - Centered card layout, no sidebar
  - Logo at top

### 1.5 Layout Shells
- [x] Create `src/routes/_dashboard.tsx` (authenticated layout):
  - Sidebar (right side in RTL) with `AppSidebar`
  - Header strip: search, notifications bell, user avatar dropdown
  - Main content area with consistent padding
  - Mobile: sidebar becomes drawer, bottom tab bar
- [x] Create `src/routes/_authority.tsx` (authority layout):
  - Similar to dashboard but with authority-specific sidebar
  - Authority context switcher at top if user has multiple authorities
- [x] Create `src/routes/_admin.tsx` (admin layout):
  - Similar to dashboard but with admin-specific sidebar
  - Platform health bar at top
- [x] Update `AppSidebar` to support role-based menu items:
  - Citizen items: dashboard, cases, participations, contributions, notifications, profile
  - Authority items: dashboard, case queue, review, initiatives, resources, map
  - Admin items: dashboard, users, authorities, moderation, analytics, audit logs
- [x] Create route guard logic in layout loaders:
  - Check auth → redirect to `/login` with `returnTo` if unauthenticated
  - Check role → show 403 component if wrong role

### 1.6 Zustand Stores
- [x] Create `src/stores/useAuthStore.ts`:
  - Current user, role, authority context, permissions
  - `setUser()`, `clearUser()`, `setAuthorityContext()`
- [x] Create `src/stores/useUIStore.ts`:
  - Sidebar collapsed state, active filters, mobile drawer open
- [x] Create `src/stores/useMapStore.ts`:
  - Map viewport, drawn geometry, selected feature, layer visibility

### 1.7 OpenAPI Type Generation
- [ ] ~~Install: `openapi-typescript`~~ *(Skipped — using manual types instead)*
- [ ] ~~Add script: `pnpm gen:types` → fetch Swagger from backend, generate TypeScript types~~ *(Skipped)*
- [ ] ~~Create `src/types/api.d.ts` from generated output~~ *(Skipped)*
- [ ] ~~Ensure all API calls use generated types (no `any`)~~ *(Skipped — using manual types in feature api.ts files)*

**Estimated effort:** 2-3 days

---

## PHASE 2 — Citizen Flow (Core UI)

**Goal:** Full citizen journey — dashboard, case creation, my cases, case detail, public explore map.

### 2.1 Citizen Dashboard
- [x] Create `src/features/dashboard/` folder
- [x] Create `src/routes/_dashboard/dashboard.tsx`:
  - KPI cards: Open Cases, Active Participations, Pending Contributions
  - Recent activity feed (last 5 case updates)
  - Upcoming initiatives (next 3 joined)
  - Map snapshot of nearby cases
  - Empty state for new user with CTA
- [x] Create dashboard API hooks: `useDashboardStats()`, `useRecentActivity()`

### 2.2 Case Creation (3-Step Wizard)
- [x] Create `src/features/cases/` folder with:
  - `api.ts` — `createCase()`, `getCases()`, `getCase()`, `updateCase()`
  - `schemas.ts` — `createCaseSchema` (Zod)
  - `hooks.ts` — `useCreateCase()`, `useCases()`, `useCase()`
  - `components/` — `CaseCard`, `CaseStatusBadge`, `CaseTimeline`, `CasePriorityIndicator`
- [x] Create `src/routes/_dashboard/cases/new.tsx`:
  - **Step 1:** Title (required), Type (icon tiles), Description (expandable)
  - **Step 2:** City (dropdown), Neighborhood (cascading), Map drawing (point/polyline/polygon)
  - **Step 3:** Photo upload (optional, max 5), Priority selector, Review summary, Submit
  - Progress indicator at top (3 numbered steps)
  - Draft persistence in session storage between steps
  - On success: confirmation screen with case ID and CTA to view case
- [ ] Integrate Google Maps drawing:
  - Use `@vis.gl/react-google-maps` already installed
  - Create `src/components/MapDrawing.tsx` reusable component
  - Outputs GeoJSON FeatureCollection
  - Supports point, polyline, polygon modes with Arabic toolbar labels
  - "Use my location" button with geolocation API

### 2.3 My Cases
- [x] Create `src/routes/_dashboard/cases/index.tsx`:
  - Filter bar: Status, Type, Date range
  - Data table (desktop) / Card list (mobile) toggle
  - Columns: Type icon, Title, Neighborhood, Status badge, Priority, Created date, Updates count
  - Row actions: View, Edit (if status=open), Share
  - Server-side pagination
  - Empty state with CTA
- [x] Create `src/routes/_dashboard/cases/$caseId.tsx`:
  - Full case detail with timeline
  - Photos gallery with lightbox
  - Map with geo features
  - Initiative section (if exists)
  - Edit option (if status=open)
  - Status history tooltip on badge click

### 2.4 Public Explore Map
- [ ] Create `src/routes/_public.tsx` (public layout):
  - Fixed topnav with logo, Explore Map, Cases, Initiatives, Login/Register
  - Full-width content, no sidebar
- [ ] Create `src/routes/_public/map.tsx`:
  - Full-screen Google Map with case/initiative markers
  - Color-coded by status (open=gray, verified=blue, in_progress=amber, resolved=green)
  - Collapsible side panel (right in RTL) with filters and entity list
  - Click marker → info popup with title, type, status, "View details" link
  - Filter controls: city, case type, status, date range
  - Clustering for dense areas
  - Mobile: side panel becomes bottom drawer
  - Empty state: "No cases in this area" + "Report now" CTA

> **Note:** `src/routes/explore.tsx` and `explore/index.tsx` exist with a simple landing page linking to cases/explore. Full map with markers/clustering is not yet implemented.

### 2.5 Public Case Listing
- [x] Create `src/routes/_public/cases/index.tsx`:
  - Filter bar + card grid (3 cols desktop, 2 tablet, 1 mobile)
  - Each card: cover image, type icon, status badge, title, location, date, priority dot
  - Server-side pagination
- [x] Create `src/routes/_public/cases/$caseId.tsx`:
  - Same as citizen case detail but public-safe only (no internal notes)
  - 404 for non-public cases

### 2.6 Shared UI Components
- [x] Create `src/components/shared/StatusBadge.tsx`:
  - Props: `status`, `entityType` (case | initiative | contribution | verification | participant | geofeature)
  - Color-coded pill with Arabic label
  - Tooltip on hover: status explanation
- [x] Create `src/components/shared/EntityCard.tsx`:
  - Cover image/icon, title, meta row, status badge, priority indicator, timestamp, action menu
- [x] Create `src/components/shared/TimelineItem.tsx`:
  - Actor avatar + name, type icon + label, content, timestamp
  - Grouped by date
- [x] Create `src/components/shared/MapPreview.tsx`:
  - Mini-map showing geo features, click to expand
- [x] Create `src/components/shared/ProgressBar.tsx`:
  - Progress bar with percentage, color coding (red <30%, yellow 30-70%, green >70%)
- [ ] Create `src/components/shared/FileGallery.tsx`:
  - Grid of images with lightbox, PDF preview
- [x] Create `src/components/shared/GeoFeatureList.tsx`:
  - List of geo features with status badges and update buttons
- [x] Create `src/components/shared/DirectionalIcon.tsx`:
  - Auto-flips icons based on document direction (RTL/LTR)
- [x] Create `src/components/shared/recharts-donut.tsx`:
  - Lazy-loaded DonutChart via React.lazy + Suspense
- [x] Create `src/components/shared/async.tsx`:
  - ErrorBoundary, PageSkeleton, TableSkeleton, CardSkeleton

**Estimated effort:** 4-5 days

---

## PHASE 3 — Authority UI

**Goal:** Full authority workflow — case queue, review, analysis, verification, initiative management.

### 3.1 Authority Dashboard
- [x] Create `src/routes/_authority/dashboard.tsx`:
  - KPI row: Queue Depth, Overdue Cases, Active Initiatives, Pending Contributions
  - Case queue preview (top 5 by priority)
  - Today's initiatives list
  - Team activity feed (last 24h)
  - Case status distribution donut chart (Recharts)
  - Operational map with initiative zones

> **Note:** Dashboard exists with stats cards. Two inner sections ("القضايا الحديثة" and "نشاط الفريق") show hardcoded "لا توجد بيانات" placeholder text.

### 3.2 Case Queue
- [x] Create `src/routes/_authority/cases/index.tsx`:
  - Data table with advanced filters (type, status, neighborhood, priority, date range)
  - Columns: Priority (sortable), ID, Title, Type, Neighborhood, Date, Days Waiting, Status
  - Default sort: priority desc, date asc
  - Unreviewed cases highlighted
  - Bulk actions: status change (V2)
  - Row click → navigate to review page
  - Keyboard shortcuts: j/k navigate, Enter open, a accept, r reject
  - Mobile: card list instead of table

### 3.3 Review Case
- [x] Create `src/routes/_authority/cases/$caseId/index.tsx`:
  - Full-width page, back button to queue
  - Header: title, ID, status badge, priority badge
  - Sticky action bar: Accept, Reject, Verify
  - **Tab 1 — Details:** Full case info, photos gallery, map with geo features
  - **Tab 2 — Analysis:** AI/manual analysis card, "Add manual analysis" button
  - **Tab 3 — Requirements:** Resource requirements list, "Add requirement" button
  - **Tab 4 — Verification:** Verification form (verified/rejected/needs_more_info)
  - **Tab 5 — Timeline:** Full CaseUpdate history
- [ ] Create analysis form component:
  - Method (manual/hybrid), summary, estimated people/cost/duration, confidence score
- [ ] Create requirements management:
  - Resource picker from catalog, quantity input, notes field
  - Bulk replace all requirements
- [x] Create verification form:
  - Decision dropdown, notes field, submit
  - On verify: case status → verified, notification sent

### 3.4 Initiative Management
- [x] Create `src/features/initiatives/` folder with:
  - `api.ts` — CRUD, join/leave, participants
  - `schemas.ts` — `createInitiativeSchema`
  - `hooks.ts` — `useInitiatives()`, `useCreateInitiative()`, `useJoinInitiative()`
  - `components/` — `InitiativeCard`, `ParticipantList`
- [x] Create `src/routes/_authority/initiatives/index.tsx`:
  - Filter bar + card grid
  - Each card: title, status, date, participant count, linked case
  - "Create Initiative" button
- [ ] Create `src/routes/_authority/initiatives/new.tsx`:
  - Multi-section form:
    - Basics: title (pre-filled from case), description, status
    - Timeline: scheduled date, start/end datetime
    - Logistics: target participants, meeting point (map + text)
    - Budget: required budget, currency
    - Geo features: pre-populated from case, editable
  - Review & publish flow
  - Validation: start > scheduled, end > start, target > 0
- [ ] Create `src/routes/_authority/initiatives/$initiativeId/index.tsx`:
  - Full initiative detail
  - Tabs: Overview, Participants, Contributions, Geo Progress
  - Edit button (if planning status)
  - Publish button (planning → active)

### 3.5 Participant Management
- [ ] Create `src/routes/_authority/initiatives/$initiativeId/participants.tsx`:
  - Table of participants: name, status, joined date, confirmed date
  - Actions: confirm, mark attended, mark absent
  - Filter by status
  - Export CSV button

### 3.6 Resource Planning
- [ ] Create `src/routes/_authority/resources/index.tsx`:
  - Two-panel layout: resource catalog (left) + requirements for selected case (right)
  - Drag-and-drop to add resources from catalog
  - Edit quantity, remove, notes per requirement

**Estimated effort:** 5-6 days

---

## PHASE 4 — Contributions & Notifications

**Goal:** Contribution pledge, approval, delivery tracking, and notification center.

### 4.1 Contribution UI
- [x] Create `src/features/contributions/` folder with:
  - `api.ts` — CRUD, approve/reject, deliveries
  - `schemas.ts` — `createContributionSchema`, `approveContributionSchema`
  - `hooks.ts` — `useContributions()`, `useCreateContribution()`, `useApproveContribution()`
  - `components/` — `ContributionCard`, `ContributionProgress`, `DeliveryForm`
- [x] Create `src/routes/_dashboard/contributions/index.tsx` (citizen view):
  - My contributions list with status badges
  - "New Contribution" button
- [x] Create contribution pledge form:
  - Type: resource or financial
  - Resource: select from required resources, quantity
  - Financial: amount, currency
  - Notes (optional)
- [ ] Create `src/routes/_authority/initiatives/$initiativeId/contributions.tsx`:
  - Table of contributions: contributor, type, resource/amount, status, date
  - Actions: Approve, Reject (with reason modal)
  - Delivery recording form
  - Contribution status funnel chart (pledged → approved → delivered)

### 4.2 Delivery Tracking
- [x] Create delivery recording dialog:
  - Delivered quantity/amount, date, notes, photos (optional)
  - On submit: creates ContributionDelivery record
  - Partial delivery handling: status → partially_delivered
  - Full delivery: status → delivered

### 4.3 Notification Center
- [x] Create `src/features/notifications/` folder with:
  - `api.ts` — list, mark read, mark all read, unread count
  - `hooks.ts` — `useNotifications()`, `useUnreadCount()`, `useMarkRead()`
- [x] Create notification bell in header:
  - Badge count (red circle, max "99+")
  - Click opens side panel (left in RTL)
- [ ] Create notification panel:
  - Grouped by date
  - Each item: icon, text, timestamp, unread indicator (blue dot)
  - Mark all read button
  - Click notification → navigate to entity
- [x] Create `src/routes/_dashboard/notifications/index.tsx`:
  - Full notification page with filters (read/unread, type)

### 4.4 Profile & Settings
- [x] Create `src/routes/_dashboard/profile/index.tsx`:
  - Profile form: full name, phone, city, neighborhood
  - Avatar upload
  - Notification preferences (in-app, email per event type)
- [ ] Create `src/routes/_dashboard/settings/index.tsx`:
  - Change password
  - Delete avatar

**Estimated effort:** 3-4 days

---

## PHASE 5 — Admin UI

**Goal:** Platform governance — user management, authority verification, moderation, audit logs, analytics.

### 5.1 Admin Dashboard
- [x] Create `src/routes/_admin/dashboard.tsx`:
  - KPI cards: Total Users, Active Cases, Active Initiatives, Moderation Queue, Verified Authorities
  - Case intake trend chart (8 weeks)
  - Resolution rate trend
  - City-wise activity heatmap
  - User registration trend

### 5.2 User Management
- [x] Create `src/routes/_admin/users/index.tsx`:
  - Data table: ID, Name, Email, City, Role, Active/Suspended, Registration date, Last seen
  - Actions: View, Suspend/Activate, Change role
  - Bulk actions: Suspend, Activate, Export CSV
  - Search by name/email
- [ ] Create `src/routes/_admin/users/$userId.tsx`:
  - Full user detail: profile, case count, participation count, contribution count
  - Activity history
  - Suspend/Activate button with confirmation dialog

### 5.3 Authority Management
- [x] Create `src/routes/_admin/authorities/index.tsx`:
  - Table: ID, Name, Type, City, Verified, Member count, Active initiatives
  - Actions: View, Verify/Unverify, View members
- [ ] Create `src/routes/_admin/authorities/$authorityId.tsx`:
  - Full authority detail: info, member list, cases, initiatives
  - Verify button with confirmation

### 5.4 Moderation Queue
- [ ] Create `src/routes/_admin/moderation/index.tsx`:
  - Tabs: Flagged Cases | Pending Authority Verifications | User Reports
  - Each item: entity type, flag reason, date
  - Actions: Dismiss, Archive, Escalate
  - All actions require confirmation dialog with reason field

### 5.5 Audit Logs
- [x] Create `src/routes/_admin/audit-logs/index.tsx`:
  - Read-only table: Timestamp, Actor, Action, Entity, Summary, IP
  - Filters: Actor, Action type, Entity type, Date range
  - CSV export
  - No destructive actions

### 5.6 Analytics
- [x] Create `src/routes/_admin/analytics/index.tsx`:
  - Platform-wide charts: case status distribution, intake vs resolution, user growth
  - Authority performance table
  - Case aging heatmap
  - Participation metrics

**Estimated effort:** 3-4 days

---

## PHASE 6 — Polish & Performance

**Goal:** Dashboards are meaningful, UX is polished, performance is acceptable.

### 6.1 Charts & Analytics
- [x] Install Recharts
- [x] Create reusable chart components:
  - `DonutChart` (case status distribution)
  - `BarChart` (intake vs resolution)
  - `LineChart` (trends)
  - `FunnelChart` (contribution status)
- [ ] RTL adjustments for all charts (legend below, axes mirrored)
- [x] Lazy-load chart components with Suspense + skeleton fallback

> **Note:** DonutChart is implemented. BarChart, LineChart, FunnelChart are not yet created as separate reusable components.

### 6.2 Mobile UX Polish
- [x] Bottom tab bar for citizen mobile navigation (4 items + FAB)
- [ ] Sidebar becomes drawer on mobile
- [ ] All tables → card lists on mobile
- [ ] Map drawing mobile-optimized (full-screen mode, minimal UI)
- [ ] Touch targets minimum 44x44px
- [ ] iOS safe area handling

### 6.3 Empty & Error States
- [x] Complete all empty states with Arabic messages and CTAs (per Section 9.4 of master plan)
- [x] Complete all error states with Arabic messages (per Section 9.5)
- [x] Error boundaries per dashboard section
- [ ] Network error handling with retry

### 6.4 Loading States
- [x] Skeleton layouts for all pages
- [x] Skeleton rows for tables
- [x] Skeleton cards for grids
- [x] Button loading spinners with Arabic text ("جارٍ الحفظ...")

### 6.5 Performance
- [ ] Bundle analysis: identify heavy dependencies, lazy-load map SDK
- [ ] Route-level code splitting (TanStack Start handles this)
- [ ] Image optimization: WebP, lazy loading, blur placeholders
- [ ] Cache strategy: TanStack Query stale times per entity type
- [ ] Prefetch critical data in route loaders

### 6.6 Accessibility
- [ ] Keyboard navigation for all interactive elements
- [ ] Screen reader labels (aria-label) in Arabic
- [ ] Color contrast WCAG AA compliance
- [ ] Focus management in modals and dialogs

**Estimated effort:** 3-4 days

---

## Technical Dependencies & Installation

### New packages needed for frontend:
```bash
pnpm add i18next react-i18next i18next-browser-languagedetector
pnpm add axios
pnpm add zod @hookform/resolvers
pnpm add recharts
pnpm add openapi-typescript -D
```

### Backend packages (already installed):
- `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`
- `@nestjs/event-emitter`
- `@nestjs/bull`, `bullmq`, `ioredis` (for future queue jobs)

---

## Route Structure (Current Implementation)

```
src/routes/
├── __root.tsx                          ← Root with TooltipProvider ✅
├── _auth.tsx                           ← Auth layout (centered card) ✅
│   ├── login.tsx                       ✅
│   └── register.tsx                    ✅
├── explore.tsx                         ← Public layout ✅
│   ├── index.tsx                       ← Landing page (simple links) ✅
│   ├── cases.tsx                       ← Public cases list ✅
│   └── cases/
│       └── $caseId.tsx                 ← Public case detail ✅
├── _dashboard.tsx                      ← Citizen layout (sidebar + header) ✅
│   ├── dashboard.tsx                   ← Citizen dashboard ✅
│   ├── cases.tsx                       ← Layout route ✅
│   ├── cases/
│   │   ├── index.tsx                   ← My cases ✅
│   │   ├── new.tsx                     ← Create case (3-step wizard) ✅
│   │   └── $caseId.tsx                 ← Case detail (citizen view) ✅
│   ├── participations.tsx              ← My participations list ✅
│   ├── participations/
│   │   └── $initiativeId.tsx           ← Initiative detail ✅
│   ├── contributions.tsx               ← My contributions list ✅
│   ├── contributions/
│   │   └── $contributionId.tsx          ← Contribution detail ✅
│   ├── notifications.tsx               ← Notification center ✅
│   └── profile.tsx                     ← Profile editing ✅
├── authority.tsx                        ← Authority layout ✅
│   ├── dashboard.tsx                   ← Authority dashboard ✅
│   ├── cases/
│   │   ├── index.tsx                   ← Case queue ✅
│   │   └── $caseId.tsx                 ← Review case (4 tabs) ✅
│   └── initiatives.tsx                 ← Initiatives list ✅
├── admin.tsx                           ← Admin layout ✅
│   ├── dashboard.tsx                   ← Admin dashboard with DonutChart ✅
│   ├── users.tsx                       ← User management ✅
│   ├── authorities.tsx                 ← Authority management ✅
│   ├── audit-logs.tsx                  ← Audit log viewer ✅
│   └── analytics.tsx                   ← Platform analytics ✅
└── index.tsx                           ← Root redirect ✅
```

### Missing Routes (Not Yet Implemented)
```
├── explore/map.tsx                     ← Full interactive map with markers/clustering
├── _dashboard/settings.tsx             ← Change password, delete avatar
├── authority/initiatives/new.tsx       ← Initiative creation form
├── authority/initiatives/$initiativeId.tsx ← Initiative detail (authority context)
├── authority/initiatives/$initiativeId/participants.tsx ← Participant management
├── authority/initiatives/$initiativeId/contributions.tsx ← Contribution management
├── authority/resources/index.tsx       ← Resource planning
├── admin/users/$userId.tsx             ← User detail page
├── admin/authorities/$authorityId.tsx  ← Authority detail page
├── admin/moderation/index.tsx          ← Moderation queue
```

---

## Feature Folder Structure (Current Implementation)

```
src/features/
├── auth/ ✅
│   ├── api.ts          ← login, register, refresh ✅
│   ├── schemas.ts      ← Zod validation ✅
│   ├── hooks.ts        ← useLogin, useRegister ✅
│   └── (LoginForm/RegisterForm inline in route files)
├── cases/ ✅
│   ├── api.ts          ← CRUD, status change ✅
│   ├── schemas.ts      ← createCaseSchema ✅
│   ├── hooks.ts        ← useCases, useCase, useCreateCase, usePublicCases ✅
│   └── (components inline in route files)
├── initiatives/ ✅
│   ├── api.ts ✅
│   ├── schemas.ts ✅
│   ├── hooks.ts ✅
│   └── (components inline in route files)
├── contributions/ ✅
│   ├── api.ts ✅
│   ├── schemas.ts ✅
│   ├── hooks.ts ✅
│   ├── pledge-modal.tsx ✅
│   └── delivery-tracking.tsx ✅
├── notifications/ ✅
│   ├── api.ts ✅
│   ├── hooks.ts ✅
│   └── (components inline in route files)
├── locations/ ✅
│   ├── api.ts ✅
│   └── hooks.ts ✅
├── resources/ ✅
│   ├── api.ts ✅
│   └── hooks.ts ✅
├── admin/ ✅
│   ├── api.ts ✅
│   └── hooks.ts ✅
├── dashboard/ ✅
│   ├── api.ts ✅
│   └── hooks.ts ✅
└── map/ ✅
    ├── components/     ← map-toolbar, map-event-handler, polygon-overlay, vegetation-overlay, data-panel ✅
    ├── hooks/use-polygon-drawing.ts ✅
    └── utils/          ← geo-utils, mock-vegetation ✅
    └── map-view.tsx ✅
```

### Missing Feature Folders/Files
```
├── cases/components/     ← CaseCard, CaseStatusBadge, CaseTimeline, CasePriorityIndicator (inline in routes)
├── initiatives/components/ ← InitiativeCard, ParticipantList
├── contributions/components/ ← ContributionCard, ContributionProgress (inline in routes)
├── notifications/components/ ← NotificationBell, NotificationPanel
├── admin/components/    ← AdminStats, ModerationQueue
├── dashboard/components/ ← KpiCard, ActivityFeed
└── geo/components/      ← MapDrawing (full drawing integration pending)
```

---

## API Endpoints Map (Backend → Frontend)

| Frontend Feature | Backend Endpoint | Method |
|---|---|---|
| Login | `/api/v1/auth/login` | POST |
| Register | `/api/v1/auth/register` | POST |
| Refresh token | `/api/v1/auth/refresh` | POST |
| Logout | `/api/v1/auth/logout` | POST |
| My profile | `/api/v1/users/me` | GET |
| Update profile | `/api/v1/users/me` | PATCH |
| Cities list | `/api/v1/locations/cities` | GET |
| Neighborhoods by city | `/api/v1/locations/cities/:id/neighborhoods` | GET |
| Resources list | `/api/v1/resources` | GET |
| Currencies list | `/api/v1/resources/currencies` | GET |
| Create case | `/api/v1/cases` | POST |
| My cases | `/api/v1/cases/my` | GET |
| Public cases | `/api/v1/cases/public` | GET |
| Case detail | `/api/v1/cases/:id` | GET |
| Update case | `/api/v1/cases/:id` | PATCH |
| Case status change | `/api/v1/cases/:id/status` | PATCH |
| Case analyses | `/api/v1/cases/:id/analyses` | GET |
| Create analysis | `/api/v1/cases/:id/analyses` | POST |
| Case requirements | `/api/v1/cases/:id/requirements` | GET |
| Add requirement | `/api/v1/cases/:id/requirements` | POST |
| Case verifications | `/api/v1/cases/:id/verifications` | GET |
| Create verification | `/api/v1/cases/:id/verifications` | POST |
| Case updates/timeline | `/api/v1/cases/:id/updates` | GET |
| Public initiatives | `/api/v1/initiatives/public` | GET |
| Initiatives list | `/api/v1/initiatives` | GET |
| Create initiative | `/api/v1/initiatives` | POST |
| Initiative detail | `/api/v1/initiatives/:id` | GET |
| Update initiative | `/api/v1/initiatives/:id` | PATCH |
| Join initiative | `/api/v1/initiatives/:id/join` | POST |
| Leave initiative | `/api/v1/initiatives/:id/leave` | POST |
| Initiative participants | `/api/v1/initiatives/:id/participants` | GET |
| My contributions | `/api/v1/contributions/my` | GET |
| Initiative contributions | `/api/v1/contributions/initiative/:id` | GET |
| Create contribution | `/api/v1/contributions` | POST |
| Approve contribution | `/api/v1/contributions/:id/approve` | POST |
| Cancel contribution | `/api/v1/contributions/:id/cancel` | POST |
| Add delivery | `/api/v1/contributions/:id/deliveries` | POST |
| Deliveries list | `/api/v1/contributions/:id/deliveries` | GET |
| Notifications | `/api/v1/notifications` | GET |
| Mark read | `/api/v1/notifications/:id/read` | PATCH |
| Mark all read | `/api/v1/notifications/read-all` | PATCH |
| Unread count | `/api/v1/notifications/unread-count` | GET |
| Admin stats | `/api/v1/admin/stats` | GET |
| Admin users | `/api/v1/admin/users` | GET |
| Admin user detail | `/api/v1/admin/users/:id` | GET |
| Update user (admin) | `/api/v1/admin/users/:id` | PATCH |
| Suspend user | `/api/v1/admin/users/:id/suspend` | PATCH |
| Activate user | `/api/v1/admin/users/:id/activate` | PATCH |
| Admin authorities | `/api/v1/admin/authorities` | GET |
| Verify authority | `/api/v1/admin/authorities/:id/verify` | PATCH |
| Admin cases | `/api/v1/admin/cases` | GET |
| Audit logs | `/api/v1/admin/audit-logs` | GET |

---

## Arabic Static Content Reference

All UI strings are in Arabic. Key reference tables from the master plan:

### Status Labels
| Enum | Arabic | Color |
|---|---|---|
| open | مفتوحة | Gray |
| under_review | قيد المراجعة | Blue |
| verified | تم التحقق | Teal |
| planned | مخططة | Purple |
| in_progress | قيد التنفيذ | Amber |
| resolved | تم الحل | Green |
| rejected | مرفوضة | Red |
| archived | مؤرشفة | Gray (muted) |

### Button Labels
| Action | Arabic |
|---|---|
| Submit report | أبلغ عن قضية |
| Continue | التالي |
| Save | حفظ |
| Cancel | إلغاء |
| Confirm | تأكيد |
| Join initiative | انضم للمبادرة |
| Contribute | ساهم |
| Approve | قبول |
| Reject | رفض |
| Verify | تحقق |
| Publish | نشر |

### Empty States
| Screen | Arabic Message |
|---|---|
| My Cases (new) | لم تُبلِّغ عن أي قضية بعد. ساعد في تحسين مجتمعك بالإبلاغ عن أول مشكلة. |
| Notifications | لا إشعارات جديدة لديك. ستصلك التحديثات هنا. |
| Case Queue | لا توجد قضايا جديدة في قائمتك حالياً. |

---

## Risk Mitigation

| Risk | Mitigation |
|---|---|
| Google Maps drawing complexity | Prepare fallback: coordinate input form if drawing fails. Allocate 2 days for integration testing. |
| RTL layout bugs | Test every component in RTL. Use CSS logical properties exclusively. Set up RTL Storybook variant. |
| API type drift | Run `openapi-typescript` on every backend change. CI check for type mismatches. |
| Bundle size bloat | Lazy-load map SDK, charts. Track bundle size in CI. Flag PRs >20KB increase. |
| Auth token management | Use httpOnly cookies if possible, otherwise localStorage with refresh token rotation. Test expiry flow. |

---

## Total Estimated Effort

| Phase | Effort |
|---|---|
| Phase 0 — Backend Finalization | 1-2 hours |
| Phase 1 — Frontend Foundation | 2-3 days |
| Phase 2 — Citizen Flow | 4-5 days |
| Phase 3 — Authority UI | 5-6 days |
| Phase 4 — Contributions & Notifications | 3-4 days |
| Phase 5 — Admin UI | 3-4 days |
| Phase 6 — Polish & Performance | 3-4 days |
| **Total** | **~3-4 weeks** |

---

## Execution Order

1. **Phase 0** (1-2 hours) — Get backend running with database
2. **Phase 1** (2-3 days) — Foundation: rebrand, RTL, i18n, API client, auth, layouts
3. **Phase 2** (4-5 days) — Citizen flow: dashboard, case creation, my cases, public map
4. **Phase 3** (5-6 days) — Authority: case queue, review, initiatives, participants
5. **Phase 4** (3-4 days) — Contributions, notifications, profile
6. **Phase 5** (3-4 days) — Admin: users, authorities, moderation, audit logs
7. **Phase 6** (3-4 days) — Polish: charts, mobile, empty states, performance

**Milestone after Phase 2+3:** One complete journey works end-to-end — citizen reports → authority reviews → initiative created → volunteer joins.

---

*End of Himma Implementation Plan (Execution Phase)*
