# Himma — Civic Operations Platform
## Complete Product, UX, Architecture & Implementation Plan

> **Document Purpose:** This plan is implementation-oriented. Every section is written to be directly converted into engineering epics, UX wireframe specs, and backlog tickets. No section is theoretical.

---

# SECTION 1 — PRODUCT VISION

## 1.1 What the System Is

Himma is a civic operations platform designed to close the gap between community-reported problems and government or organizational action. It is not a suggestion box, a petition platform, or a passive reporting app. It is an **end-to-end operational system** that takes a civic issue from street-level observation through analysis, verification, resource planning, execution, and public resolution tracking.

The name "همة" (Himma) — meaning resolve, determination, and ambition in Arabic — reflects the platform's core identity: this is a place where communities and institutions come together to act, not just observe.

The system operates at three simultaneous layers:
- **Public layer:** Any citizen can report, view, and follow civic issues and community initiatives
- **Operational layer:** Authorities, NGOs, and volunteers plan and execute responses
- **Administrative layer:** Platform administrators govern data quality, user trust, and system integrity

## 1.2 Who the Users Are

The platform serves a heterogeneous user base that must coexist without friction:

| Actor | Definition |
|---|---|
| **Citizen** | Any resident who observes and reports civic issues, follows progress, or participates in initiatives |
| **Volunteer** | A citizen with elevated participation intent — joins initiatives, delivers contributions |
| **Authority Member** | Employee of a government body, NGO, private organization, or community group with operational responsibilities |
| **Authority Admin** | Manager within an authority who can create initiatives, assign tasks, approve contributions |
| **Platform Admin** | Himma staff with full moderation, governance, and analytics access |

## 1.3 Core Value Proposition

For **citizens:** Your report doesn't disappear. You can see exactly where it is, who is reviewing it, and when it will be addressed. You can participate in fixing it.

For **authorities:** You have a structured intake, triage, analysis, and execution pipeline. You can coordinate across organizations, manage resources, track delivery, and demonstrate results publicly.

For **volunteers:** You can find real, verified, actionable initiatives in your neighborhood. You can contribute skills, resources, or money with full accountability for where it goes.

For **government accountability:** Everything is auditable. Every status change, every approval, every contribution, every delivery is on record with timestamps and actor attribution.

## 1.4 Role Differentiation

### User vs Authority vs Admin

**User (Citizen/Volunteer)**
- Operates from personal context: their city, neighborhood, and issues they care about
- Primary actions: report cases, follow cases, join initiatives, make contributions
- Trust is earned progressively through verified reports and completed participations
- Sees only what is public or personal to them
- Cannot see other users' data, internal review notes, or authority-internal discussions

**Authority**
- Operates from organizational context: their mandate, geography, and resource capacity
- Primary actions: review cases, create initiatives, assign requirements, approve/reject contributions, update status, add verifications
- Has visibility into case queue, initiative pipeline, and contribution tracking
- Each member has a role within the authority (admin, manager, member) with corresponding permissions
- Authority actions are logged against the authority as an entity, not just the individual user

**Admin**
- Operates from platform-wide context
- Primary actions: moderate content, verify/suspend users and authorities, manage geo data, access analytics, view all audit logs
- Can impersonate authority context for support purposes (with audit trail)
- Never directly participates in civic operations (to maintain neutrality)
- Governs the trust infrastructure of the entire platform

## 1.5 How a Case Evolves into an Initiative

This lifecycle is the core operational flow of Himma:

```
REPORT → TRIAGE → ANALYSIS → VERIFICATION → PLANNING → INITIATIVE → EXECUTION → RESOLUTION
```

**Detailed flow:**

1. **Open** — A citizen submits a case with title, description, type, location (geo features), and optional photos
2. **Under Review** — An authority or admin picks up the case for triage. A CaseUpdate of type `status_changed` is created
3. **Analysis** — A CaseAnalysis record is created (AI, manual, or hybrid). Estimates for people, cost, and duration are attached. Requirements (resources) are identified
4. **Verification** — One or more CaseVerification records are created by authorized reviewers. Status can become `verified`, `needs_more_info`, or `rejected`
5. **Verified** — Case has been validated as legitimate and worth addressing
6. **Planned** — An Initiative is created linked to the case. Scheduling, meeting point, target participants, and budget are set. GeoFeatures are associated
7. **In Progress** — Initiative is active. Participants have joined. Contributions are being collected. GeoFeature statuses are being updated field-level
8. **Resolved** — Case is marked resolved. Initiative marked complete. All geo features marked completed or skipped. Public summary published

At each transition, a CaseUpdate record is created, forming an immutable audit trail.

## 1.6 How Community Engagement Becomes Real Execution

The platform transforms passive reporting into active participation through three mechanisms:

**Participation:** Volunteers join initiatives. Their `ParticipantStatus` progresses from `joined` → `confirmed` → `attended`. This creates accountability and enables post-event verification of community turnout.

**Contribution:** Both users and authorities can pledge resources (tools, equipment, materials) or financial contributions. Each pledge creates a Contribution record with a status workflow: `pledged` → `approved` → `partially_delivered` → `delivered`. Partial delivery is tracked through ContributionDelivery records, allowing granular fulfillment tracking.

**Geo Execution:** Each GeoFeature attached to an initiative has its own `GeoFeatureStatus` (pending, in_progress, completed, skipped). Field operators can update individual locations as work progresses, enabling real-time geographic progress tracking visible to the public.

---

# SECTION 2 — USER PERSONAS

## Persona 1: Khalid — The Active Citizen

**Background:** 34-year-old school teacher. Lives in a mid-sized neighborhood. Uses his phone for everything. Moderately tech-literate. Cares deeply about his street and the cleanliness of public spaces near his children's school.

**Goals:**
- Report the broken sidewalk in front of the school quickly and move on
- Know that his report is being taken seriously
- Celebrate when the problem gets fixed

**Pain Points:**
- Has submitted complaints to municipality before and heard nothing
- Doesn't know who is responsible for what
- Doesn't have time for complex forms
- Feels powerless when nothing happens

**Needs:**
- A reporting flow under 3 minutes on mobile
- Clear confirmation that submission was received
- Status notifications without needing to check manually
- One-tap access to his case history

**Most-used screens:** Landing page, Create Case (mobile), My Cases, Notifications

**Technical comfort:** Medium. Uses WhatsApp, social media. Not comfortable with complex UIs.

**Motivations:** Civic pride, protecting his neighborhood, being heard by authorities

---

## Persona 2: Mariam — The NGO Field Coordinator

**Background:** 29-year-old employee at a local environmental NGO. Manages field volunteers for tree-planting and cleaning campaigns. Coordinates with municipality on shared initiatives. Manages a team of 12.

**Goals:**
- Organize initiatives efficiently without WhatsApp chaos
- Know which areas need the most attention
- Track volunteer attendance and contribution delivery
- Report progress back to her NGO director

**Pain Points:**
- Currently manages everything in spreadsheets and WhatsApp groups
- Loses track of who committed to bringing which supplies
- No official system to coordinate with municipality
- Difficult to prove impact to donors

**Needs:**
- Initiative planning tools with schedule and meeting point
- Volunteer management (confirm, track attendance)
- Contribution tracking with delivery confirmations
- Exportable reports for internal use

**Most-used screens:** Authority Dashboard, Initiative Planning, Volunteer Management, Contribution Tracking, Analytics

**Technical comfort:** High. Uses project management tools at work.

**Motivations:** Organizational effectiveness, measurable impact, donor accountability

---

## Persona 3: Ahmed — The Municipality Engineer

**Background:** 41-year-old civil engineer at the municipal roads department. Reviews infrastructure cases. Has authority over road repair and public works within his district. Cautious about accepting work he can't resource.

**Goals:**
- Quickly triage the case queue to identify actionable vs. noisy reports
- Understand the scope of a case before committing resources
- Coordinate with other departments or contractors
- Document all decisions for administrative accountability

**Pain Points:**
- Currently receives unstructured complaints via phone and email
- No central record of what his department has committed to
- Difficult to estimate resource requirements without site visits
- Gets blamed publicly for inaction on cases he can't see

**Needs:**
- Structured case queue with filtering by type, priority, and area
- AI analysis summaries to pre-triage complexity
- Clear requirement and resource planning tools
- Audit trail for every decision he makes
- Ability to reject with documented reason

**Most-used screens:** Authority Cases Queue, Review Case, Case Analysis, Initiative Planning, Resource Planning

**Technical comfort:** Medium. Uses government systems. Not a power user. Values clarity over features.

**Motivations:** Operational efficiency, avoiding public blame, clear accountability

---

## Persona 4: Nour — The Platform Admin

**Background:** 27-year-old Himma platform operations manager. Responsible for data quality, user trust, and platform health. Handles escalations, suspicious reports, and authority verifications.

**Goals:**
- Keep the platform free of spam and bad-faith reports
- Verify legitimate authorities before they gain operational access
- Identify trends in civic issues by city/neighborhood
- Ensure audit trails are complete and accessible

**Pain Points:**
- Volume of incoming cases can spike during events or crises
- Fake accounts submitting duplicate or malicious cases
- Authorities onboarding without clear verification process
- No dashboard showing operational health across the platform

**Needs:**
- Moderation queue with bulk actions
- Authority verification workflow
- User activity analytics and anomaly flagging
- Geo management tools for cleaning up bad geometry
- Full audit log access with filtering

**Most-used screens:** Global Dashboard, Moderation Queue, User Management, Authority Management, Audit Logs, Analytics

**Technical comfort:** Very high. Technical background. Power user.

**Motivations:** Platform integrity, civic trust, operational excellence

---

## Persona 5: Sami — The Young Volunteer

**Background:** 21-year-old university student. Enthusiastic about community service. Participates in cleanup drives. Wants to contribute meaningfully but doesn't know where to start. Primarily on mobile.

**Goals:**
- Discover volunteer opportunities near him
- Sign up easily and know where to show up
- Track his contribution history
- Feel like he made a difference

**Pain Points:**
- Can't find organized opportunities — mostly hears about them from friends
- Unsure if his participation is being recorded
- No way to showcase his civic contributions

**Needs:**
- Map-based initiative discovery filtered by location
- Simple one-tap join flow
- Confirmation and reminder notifications before events
- Personal participation history/profile

**Most-used screens:** Explore Map, Public Initiatives, Initiative Details, My Participations, Profile

**Technical comfort:** Very high. Digital native.

**Motivations:** Social impact, community identity, building a record of service

---

## Persona 6: Layla — The Field Operator

**Background:** 35-year-old municipal field supervisor. Goes to sites and updates progress. Not desk-based. Works from her phone in the field. May have limited connectivity in some areas.

**Goals:**
- Update the status of geo locations she's working on
- Upload photos as proof of work
- See which locations are assigned to today's initiative
- Communicate progress without being in the office

**Pain Points:**
- Has to call the office to report updates
- Photos taken on phone never make it into official records
- No mobile-friendly system exists for field updates

**Needs:**
- Mobile-first geo status update UI
- Offline-tolerant photo upload
- Clear map showing today's locations and their status
- Simple status buttons — no complex forms

**Most-used screens:** Initiative Details (mobile), Map View (field mode), Geo Feature Update, File Upload

**Technical comfort:** Medium. Smartphone-confident. Not desktop-based.

**Motivations:** Doing her job efficiently, proving work is done, reducing paperwork

---

# SECTION 3 — UX PHILOSOPHY

## 3.1 Foundational Principles

### Simplicity Under Complexity
The platform has a deeply complex data model — cases, analyses, verifications, initiatives, contributions, deliveries, geo features, and more. This complexity must **never be visible to users who don't need it**. A citizen reporting a broken road should feel like they're using a simple, friendly civic app. A municipality engineer should feel like they're using a professional operations tool. The complexity lives in the system; the UX simplifies access to just what each user needs, at exactly the right moment.

**Implementation implication:** Use progressive disclosure extensively. Show basic information by default. Reveal advanced details on user action. Never load a page with 12 columns of data when 4 will serve 90% of use cases.

### Map-First Experience
Geography is the organizing principle of civic issues. Before anything else, a user should be able to look at a map and immediately understand what is happening in their city. The map is not a feature — it is the primary navigation layer for public users and field operators.

**Implementation implication:** The explore map is the hero of the public interface. Authority dashboards should have map overlays. Field operators work from the map, not from lists. Every case and initiative should be locatable on a map within 2 clicks.

### Trust and Transparency
Civic platforms live or die by trust. Every user must be able to verify: who reported this, who reviewed it, what decision was made, and why. Status must be visible at all times. Rejection reasons must be human-readable. No black boxes.

**Implementation implication:** Case timelines must be rendered as readable audit trails, not raw logs. Every status badge must link to its history. Rejection always requires a reason. Verification status must be prominent.

### Auditability by Design
Every action taken by every actor must be traceable. This is non-negotiable for a platform that may be used by government entities who have legal accountability obligations.

**Implementation implication:** CaseUpdate and audit event data must be rendered, not hidden. Admin views must always show who did what and when. Never allow destructive actions without confirmation and logging.

### Community Engagement as a First-Class Experience
Participation is not a secondary feature. Volunteers joining an initiative, citizens contributing resources, community members following a case — these are core emotional touchpoints that make users feel the platform is alive and responsive.

**Implementation implication:** Initiative pages must show real-time participant counts, contribution progress, and geo completion percentages. Notifications should celebrate milestones ("10 volunteers have joined!"). Profile pages should show meaningful civic contribution history.

### Mobile-First Civic Interaction
The majority of citizens will interact with this platform on a phone, often outdoors, sometimes with limited time and attention. The mobile experience must be excellent, not a downgraded desktop.

**Implementation implication:** All reporting flows, join flows, and contribution flows must be fully functional and beautiful on mobile. Map interactions on mobile require dedicated UX thought (no hover states, larger tap targets, thumb-friendly layouts). Field operators need offline-tolerant flows.

### Arabic RTL UX as Native, Not Adapted
This platform is designed for Arabic speakers. RTL is not a post-hoc adaptation — it is a foundational design decision. Typography, spacing, icon direction, modal flow, and reading patterns all follow Arabic RTL conventions.

**Implementation implication:** All UI components must be RTL-native. Icons with directionality (arrows, chevrons) must flip. Form flows go right-to-left. Text alignment is right by default. No English UI copied and mirrored — write for Arabic speakers from the beginning.

### Low-Friction Reporting
The moment between "I see a problem" and "I've reported it" must be as short as possible. Every field added to the report form is a friction point. Every required field must be justified. Optional fields must be clearly optional.

**Implementation implication:** Case creation should be achievable in under 3 minutes on mobile. Location can be set by map tap. Photos are optional at creation time. Description can be voice-input friendly. Progressive enhancement: basic submission first, enrich later.

### Operational Clarity
Authority users live in this system. They need to process cases efficiently, not hunt for information. Information hierarchy, table design, filter systems, and status labeling all serve operational clarity.

**Implementation implication:** Authority dashboards must surface queue depth, aging, and priority at a glance. Table rows must be scannable. Filter systems must be persistent within a session. Keyboard shortcuts should be supported for power users.

### Status Visibility
Users should never have to ask "what's happening with my case?" The answer must be visible immediately on any related screen without navigation.

**Implementation implication:** Status badges must be prominent, color-coded, and consistently placed. Status history must be accessible from the same view. Last-updated timestamps are mandatory. Empty states must explain what state a case is in and what happens next.

## 3.2 Emotional Design Goals

**For the citizen:** I feel heard. My problem is real and visible. Someone is working on it. I can see progress.

**For the authority member:** I am in control of my queue. I understand what I'm looking at. I can make decisions confidently. My work is documented.

**For the volunteer:** I belong to something meaningful. My contribution matters. I know where to be and when. My effort is recorded.

**For the admin:** The platform is clean and healthy. I can see everything I need. I trust the data.

## 3.3 Emotional Anti-Patterns to Avoid

- The **void**: User submits a report and sees no feedback, no status, no indication anything happened → Always confirm submission with next steps
- The **confusion**: User sees a status badge without understanding what it means → All status labels must have tooltips or legends
- The **wall**: User hits a permission error with no explanation → Explain why access is limited and what the user can do instead
- The **overload**: Authority user opens the dashboard and sees 47 unread items with no priority → Always surface the most urgent items first with clear prioritization

---

# SECTION 4 — INFORMATION ARCHITECTURE

## 4.1 Navigation Zones

The platform has four distinct navigation contexts, each with its own sidebar, header behavior, and information hierarchy:

| Zone | Users | Purpose |
|---|---|---|
| **Public** | Anonymous visitors | Discovery, transparency, awareness |
| **Citizen** | Authenticated users (role: user) | Personal reporting, participation, tracking |
| **Authority** | Authority members | Case management, initiative ops, contributions |
| **Admin** | Platform admins | Governance, moderation, analytics |

## 4.2 Public Navigation (Unauthenticated)

**Top Navigation Bar (right to left):**
- شعار همة (Logo — rightmost in RTL)
- استكشف الخريطة (Explore Map)
- القضايا (Cases)
- المبادرات (Initiatives)
- [فضاء] (spacer)
- تسجيل الدخول / إنشاء حساب (Login / Register — leftmost in RTL)

**Mobile:** Hamburger menu opens bottom sheet with same links. Primary CTA: "أبلغ عن قضية" (Report an Issue) — always pinned as a floating action button (FAB).

## 4.3 Citizen Navigation (Authenticated)

**Sidebar (RTL, right side):**
```
[Avatar + Name]
━━━━━━━━━━━━━━━━
🏠  لوحتي
━━━━━━━━━━━━━━━━
القضايا
  📋  قضاياي
  ➕  إبلاغ عن قضية
━━━━━━━━━━━━━━━━
المشاركة
  🌱  مشاركاتي
  💚  مساهماتي
━━━━━━━━━━━━━━━━
🔔  الإشعارات    [badge]
👤  الملف الشخصي
⚙️  الإعدادات
```

**Mobile Navigation:** Bottom tab bar with 4 items:
- الرئيسية (Home)
- الخريطة (Map)
- قضاياي (My Cases)
- الإشعارات (Notifications)

Fab button: "+" for creating a new case, always visible.

## 4.4 Authority Navigation (Authenticated + Authority Member)

**Sidebar:**
```
[Authority Logo + Name]
[User name + Role badge]
━━━━━━━━━━━━━━━━
📊  لوحة التحكم
━━━━━━━━━━━━━━━━
القضايا
  📥  صندوق القضايا     [queue count]
  🔍  مراجعة القضايا
  ✅  التحقق
━━━━━━━━━━━━━━━━
المبادرات
  🗂️  المبادرات
  📅  التخطيط
  👥  المشاركون
  📦  المساهمات
━━━━━━━━━━━━━━━━
الموارد
  🔧  الموارد المطلوبة
━━━━━━━━━━━━━━━━
🗺️  الخريطة التشغيلية
🔔  الإشعارات    [badge]
[Authority Settings — admin only]
```

**Context switcher:** If a user belongs to multiple authorities, a dropdown at the top of the sidebar allows switching context without logging out. The active authority is always clearly labeled.

## 4.5 Admin Navigation

**Sidebar:**
```
[HIMMA ADMIN]
━━━━━━━━━━━━━━━━
📊  لوحة القيادة
━━━━━━━━━━━━━━━━
المستخدمون
  👤  إدارة المستخدمين
  🏛️  إدارة الجهات
━━━━━━━━━━━━━━━━
المحتوى
  🚨  قائمة الإشراف     [count]
  🗺️  إدارة المناطق
━━━━━━━━━━━━━━━━
التحليلات
  📈  التحليلات
  📋  سجل التدقيق
━━━━━━━━━━━━━━━━
⚙️  إعدادات النظام
```

## 4.6 Dashboard Hierarchy

Each dashboard follows a three-tier information hierarchy:

**Tier 1 — Health Indicators (top, always visible):** KPI cards showing the most critical numbers. For citizens: open cases count. For authorities: pending queue depth, overdue cases. For admin: platform health metrics.

**Tier 2 — Action Items (middle, prioritized):** The specific items requiring user attention right now. For authorities: cases awaiting review, contributions awaiting approval. For admin: moderation queue items.

**Tier 3 — Context & Analytics (bottom, on demand):** Trend charts, map views, recent activity feeds. Available but not dominant.

## 4.7 Search Strategy

**Global search** (available in all contexts) handles:
- Cases: by title, ID, type, neighborhood, status
- Initiatives: by title, date, area
- Users (admin only): by name, email
- Authorities: by name, type, city

Search behavior:
- Debounced, 300ms, minimum 2 characters
- Results grouped by entity type with icons
- Geo-aware: when map is open, results are biased toward visible area
- Recent searches persisted in localStorage
- Keyboard navigation (↑↓ enter)
- Mobile: dedicated search screen, not dropdown

**Contextual filters** exist within each list/table view and are persistent within a session (not global search). Filters for the case queue: type, status, priority, city, neighborhood, date range, assigned authority.

## 4.8 Notifications Architecture

**Notification types:**

| Event | Who gets notified | Channel |
|---|---|---|
| Case created | Authority (jurisdiction) | In-app + email |
| Case status changed | Reporter | In-app + push |
| Case verified | Reporter, Authority | In-app |
| Initiative created from case | Reporter | In-app + push |
| Volunteer joins initiative | Initiative creator | In-app |
| Contribution approved | Contributor | In-app + email |
| Contribution delivery confirmed | Contributor | In-app |
| Case resolved | Reporter, Participants | In-app + push + email |
| Moderation action taken | Affected user | In-app + email |

**Notification center:** Bell icon with unread badge. Opens side panel (not new page) showing grouped notifications by date. Mark all read. Individual notification links to the relevant entity.

## 4.9 Activity Feeds

**Case detail page:** Full CaseUpdate timeline rendered chronologically (oldest at top for readability, with jump-to-latest). Each entry shows: actor (user or authority), update type with human label, content if present, timestamp.

**Initiative detail page:** Activity feed showing participant joins, contribution approvals, geo status changes, and notes.

**Authority dashboard:** Team activity feed showing recent actions by authority members (last 24h by default, expandable to 7d).

## 4.10 Entity Relationships in Navigation

Every navigable entity has a consistent **context breadcrumb** (RTL):
```
الرئيسية > المدينة > الحي > القضية > المبادرة
```

Cross-entity links:
- From a Case, always one-click to its Initiative
- From an Initiative, always one-click back to its Case
- From a Contribution, one-click to its Initiative
- From a GeoFeature on the map, one-click to its Case/Initiative

---

# SECTION 5 — FRONTEND APPLICATION ARCHITECTURE

## 5.1 Technology Stack Context

- **React** (component layer)
- **TanStack Start** (SSR, file-based routing, loader/action pattern)
- **shadcn/ui** (component library, unstyled-primitive base)
- **TanStack Query** (server state, caching)
- **Zustand** (UI/client state only)
- **react-hook-form + zod** (forms)
- **i18next** (Arabic/RTL i18n)
- **dir="rtl"** on the HTML root

## 5.2 Route Structure

Using TanStack Start file-based routing, organized by feature zone:

```
routes/
├── _public/                    ← Unauthenticated layout
│   ├── index.tsx               ← Landing page
│   ├── map.tsx                 ← Explore map (public)
│   ├── cases/
│   │   ├── index.tsx           ← Public cases list
│   │   └── $caseId.tsx         ← Public case detail
│   └── initiatives/
│       ├── index.tsx           ← Public initiatives list
│       └── $initiativeId.tsx   ← Public initiative detail
├── _auth/                      ← Auth layout (login/register)
│   ├── login.tsx
│   ├── register.tsx
│   └── onboarding.tsx
├── _dashboard/                 ← Authenticated shell layout
│   ├── dashboard.tsx           ← Citizen dashboard
│   ├── cases/
│   │   ├── index.tsx           ← My cases
│   │   ├── new.tsx             ← Create case
│   │   └── $caseId/
│   │       ├── index.tsx       ← Case detail
│   │       └── edit.tsx        ← Case edit (owner)
│   ├── participations/
│   │   └── index.tsx
│   ├── contributions/
│   │   └── index.tsx
│   ├── notifications/
│   │   └── index.tsx
│   └── profile/
│       └── index.tsx
├── _authority/                 ← Authority member shell layout
│   ├── dashboard.tsx
│   ├── cases/
│   │   ├── index.tsx           ← Case queue
│   │   └── $caseId/
│   │       ├── index.tsx       ← Review case
│   │       ├── analysis.tsx
│   │       ├── requirements.tsx
│   │       └── verification.tsx
│   ├── initiatives/
│   │   ├── index.tsx
│   │   ├── new.tsx
│   │   └── $initiativeId/
│   │       ├── index.tsx
│   │       ├── participants.tsx
│   │       └── contributions.tsx
│   └── resources/
│       └── index.tsx
└── _admin/                     ← Admin shell layout
    ├── dashboard.tsx
    ├── users/
    │   ├── index.tsx
    │   └── $userId.tsx
    ├── authorities/
    │   ├── index.tsx
    │   └── $authorityId.tsx
    ├── moderation/
    │   └── index.tsx
    ├── analytics/
    │   └── index.tsx
    ├── geo/
    │   └── index.tsx
    └── audit-logs/
        └── index.tsx
```

## 5.3 Layout Architecture

Three root layout shells, each implementing a consistent pattern:

**PublicLayout:**
- Fixed topnav
- No sidebar
- Full-width main content
- RTL-aware header with language switcher
- Footer with platform information

**DashboardLayout (Citizen + Authority):**
- Fixed sidebar (right side in RTL)
- Collapsible to icon-only mode
- Header strip with search, notifications bell, user avatar
- Main content area with consistent padding
- Mobile: bottom tab bar replaces sidebar; sidebar accessible as drawer

**AdminLayout:**
- Similar to DashboardLayout but with admin-specific sidebar
- Platform health bar at top (active users, queue depth, moderation count)
- No public-facing elements

## 5.4 Protected Route Strategy

Route protection is handled at the loader level (TanStack Start loaders run server-side):

```
Route Loader:
  1. Check session token (cookie-based)
  2. If unauthenticated → redirect to /login with returnTo param
  3. If authenticated but wrong role → 403 component (not redirect)
  4. If authenticated with valid role → load data and render
```

**Role hierarchy:**
- `admin` role: access to all route groups
- `user` role with authority membership: access to `_authority` routes for their authority
- `user` role without authority membership: access to `_dashboard` only
- Unauthenticated: access to `_public` and `_auth` only

**Authority context guard:** Every `_authority` route loader verifies the user is a member of the authority being accessed (via URL param or active authority context). Authority admins see all authority routes; members see a restricted subset.

## 5.5 Dashboard Architecture

Each dashboard is composed of independent, lazy-loaded sections:

**Citizen Dashboard:**
```
Row 1: [KPI Card: Open Cases] [KPI Card: Active Participations] [KPI Card: Contributions]
Row 2: [Recent Cases (table, last 5)] [Upcoming Initiatives (list, next 3)]
Row 3: [Map snapshot — nearby cases]
```

**Authority Dashboard:**
```
Row 1: [Queue Depth] [Overdue Cases] [Active Initiatives] [Pending Contributions]
Row 2: [Case Queue Preview (top 5 by priority)] [Today's Initiatives]
Row 3: [Team Activity Feed] [Contribution Status Breakdown (chart)]
Row 4: [Operational Map — initiative zones]
```

Each card is independently queryable. Dashboard loads shell immediately, cards stream data as they resolve. Failed cards show error state without breaking neighboring cards.

## 5.6 Page Composition Strategy

Every page follows a consistent composition pattern:

```
PageContainer
  ├── PageHeader
  │   ├── Breadcrumb
  │   ├── Title
  │   ├── Subtitle (optional)
  │   └── PrimaryActions (buttons, right-aligned in LTR = left-aligned in RTL)
  ├── PageFilters (optional, persistent)
  ├── PageContent
  │   └── [Feature-specific content]
  └── PageFooter (pagination, bulk actions)
```

## 5.7 Reusable UI Patterns

**StatusBadge:** Used everywhere a status is displayed. Props: `status`, `entity` (case | initiative | contribution | verification | participant | geofeature). Renders color-coded pill with Arabic label. Clicking opens status history tooltip.

**EntityCard:** Card variant for list views. Has: thumbnail/icon, title, meta row (city + neighborhood), status badge, priority indicator, relative timestamp, action menu. Used for cases, initiatives, contributions.

**TimelineItem:** Used in CaseUpdate feeds. Props: actor (avatar + name), type (icon + label), content (optional), timestamp. Grouped by date.

**MapPreview:** Embeds a read-only mini-map showing geo features for a case or initiative. Clicking expands to full map.

**ProgressBar:** Used for initiative participant and contribution progress. Shows: current / target with percentage fill and color coding (red < 30%, yellow 30-70%, green > 70%).

**FileGallery:** Grid of uploaded images with lightbox. Supports PDF preview. Used in case detail and initiative detail.

**GeoFeatureList:** Lists geo features with their individual status badges and action buttons (for field operators). Each row: geometry type icon, notes, status badge, update button.

## 5.8 Modal Strategy

**Use modals for:** Confirmation dialogs, quick-create forms (when the form is < 5 fields), status change confirmations with reason input, file preview/lightbox.

**Use full pages for:** Case creation, initiative creation, any form with > 5 fields, any form with complex validation, any workflow with multiple steps.

**Modal patterns:**
- All modals are controlled at route level when they affect URL state (e.g., `/cases/123?modal=verify`)
- Pure UI modals (confirmations) are controlled in component state
- Modals must trap focus, support Escape key, and not close on overlay click for destructive actions
- RTL: modal title left-aligned, close button on the left (which is RTL's "far" corner)

## 5.9 Form Architecture

All forms use **react-hook-form + zod**. Schema is defined in a shared `schemas/` directory, used by both frontend validation and API request validation.

**Form composition pattern:**
```
<Form>
  <FormSection title="بيانات القضية">     ← Grouped sections with titles
    <FormRow>                               ← Two-column on desktop, one-column on mobile
      <FormField name="title">
        <FormLabel>العنوان</FormLabel>
        <Input />
        <FormDescription>وصف مختصر للمشكلة</FormDescription>
        <FormMessage />                     ← Validation error, RTL-aligned
      </FormField>
    </FormRow>
  </FormSection>
</Form>
```

**Multi-step forms:** Used for case creation (Step 1: basic info, Step 2: location + map, Step 3: photos + confirm). Steps are persisted in session storage so users don't lose progress if they navigate away.

**File upload fields:** Use optimistic upload pattern — file is uploaded immediately on selection, not on form submit. A pending attachment is shown while upload completes. On form submit, only the file ID is sent. Failed uploads show inline retry.

## 5.10 Table Architecture

Authority case queues and admin management views use data tables. Built on TanStack Table v8.

**Standard table features:**
- Server-side pagination (cursor-based, not offset, for scalability)
- Column visibility toggle (user can hide less-relevant columns)
- Persistent column order and visibility in localStorage
- Row selection for bulk actions
- Sortable columns (server-side sort)
- Row click → navigate to detail page
- Action menu per row (⋮ kebab, RTL-aware)

**Table loading state:** Skeleton rows matching approximate content dimensions, not spinner.

**Empty state:** Contextual empty state with icon, Arabic message, and primary action CTA. Never just "لا توجد نتائج" — always explain why and what the user can do.

## 5.11 Optimistic UI Strategy

Optimistic updates are applied for:
- Joining an initiative (participant status toggle)
- Marking a notification as read
- Liking/following a case (if feature added)
- Status badge updates when user initiates status change

Optimistic updates are **not** applied for:
- Case creation (requires server validation)
- Contribution creation (financial records must be server-confirmed)
- Verification decisions (consequential, must be atomic)
- Any admin action (moderation must be confirmed)

Rollback: On failure, TanStack Query's `onError` callback reverts the optimistic update and shows a toast notification with retry option.

## 5.12 Cache Strategy

**TanStack Query cache keys follow entity hierarchy:**
```
['cases', filters]           ← Case list
['cases', caseId]            ← Case detail
['cases', caseId, 'updates'] ← Case updates
['cases', caseId, 'analyses']
['initiatives', filters]
['initiatives', initiativeId]
['initiatives', initiativeId, 'participants']
```

**Cache invalidation rules:**
- Creating a case → invalidate `['cases']` list
- Updating case status → invalidate `['cases', caseId]` AND `['cases']` list
- Adding a participant → invalidate `['initiatives', id, 'participants']` only
- Admin moderation action → invalidate affected entity's cache

**Stale times:**
- Case list: 30 seconds (frequently changed)
- Case detail: 60 seconds
- Static data (resources, cities): 10 minutes
- User profile: 5 minutes

## 5.13 State Management Boundaries

**TanStack Query:** All server state. No exception.

**Zustand stores (client state only):**
- `useUIStore`: sidebar collapsed state, active filters, map viewport
- `useAuthStore`: current user, authority context, permissions
- `useMapStore`: drawn geometry, selected feature, layer visibility

**Local component state:** Form state (react-hook-form), modal open/close, dropdown open/close.

**URL state:** Filters, pagination, sort order, active tab — anything that should be shareable or browser-back-navigable.

**Never put server data in Zustand.** This is the most common architecture mistake. Zustand is for UI state only.

## 5.14 Feature-Based Organization

```
src/
├── features/
│   ├── cases/
│   │   ├── components/     ← CaseCard, CaseStatus, CaseTimeline
│   │   ├── hooks/          ← useCase, useCaseQueue, useCaseAnalysis
│   │   ├── schemas/        ← createCaseSchema, reviewCaseSchema
│   │   ├── api/            ← casesApi (TanStack Query fn wrappers)
│   │   └── utils/          ← caseStatusLabel, casePriorityColor
│   ├── initiatives/
│   ├── contributions/
│   ├── geo/
│   ├── auth/
│   ├── notifications/
│   └── admin/
├── components/
│   ├── ui/                 ← shadcn components (never edited directly)
│   └── shared/             ← StatusBadge, EntityCard, MapPreview, etc.
├── layouts/
├── lib/                    ← http client, queryClient, i18n setup
└── stores/                 ← Zustand stores
```

## 5.15 Error Handling UX

**API errors:**
- 400/422: Inline form validation errors (field-level, Arabic messages)
- 401: Redirect to login with returnTo
- 403: Inline 403 component (not redirect) — "ليس لديك صلاحية لهذا الإجراء"
- 404: Inline 404 component per entity type
- 500: Toast notification + error boundary fallback page

**Network errors:**
- Toast with retry button
- For critical flows (case creation mid-step): persist form data in session storage before showing error

**Error boundaries:** Wrap each dashboard section independently. A broken analytics card should not crash the entire dashboard.

## 5.16 Loading State UX

- **Page loads:** Skeleton layouts that match the actual page structure
- **Table loads:** Skeleton rows (5–10) with correct column widths
- **Card loads:** Skeleton cards with correct aspect ratios
- **Map loads:** Spinner overlay on map container (map SDK handles its own loading)
- **Button actions:** Loading spinner inside button, button disabled, text changes to present-continuous Arabic ("جارٍ الحفظ...", "جارٍ الإرسال...")
- **Never use full-page spinners** for data that can be streamed or skeleton-loaded

## 5.17 RTL Implementation Strategy

**Foundational:**
- `<html dir="rtl" lang="ar">` — set once, applied everywhere
- CSS logical properties everywhere: `margin-inline-start` not `margin-left`, `padding-inline-end` not `padding-right`
- Tailwind CSS with RTL plugin (`tailwindcss-rtl`) or use logical property variants

**Typography:**
- Arabic font: Noto Kufi Arabic or IBM Plex Arabic — high legibility, good weight range, modern feel
- Line height: Arabic script requires 1.6–1.8× (vs 1.4–1.5× for Latin)
- Letter spacing: do not apply letter spacing to Arabic text — it breaks ligatures
- Numbers: Use Eastern Arabic numerals (٠١٢٣٤٥٦٧٨٩) in citizen-facing content, Western Arabic (0123456789) in data tables and admin interfaces

**Icon directionality:**
- `ChevronRight` / `ChevronLeft` must be flipped in RTL (→ becomes ←)
- Back button: points right in RTL (→)
- Forward button: points left in RTL (←)
- Use a `DirectionalIcon` wrapper component that auto-flips based on document direction

**Component-specific RTL:**
- Tables: first column is rightmost in RTL
- Toasts/notifications: appear from the right in RTL
- Modals: close button on the left side (RTL's "far corner")
- Date picker: calendar reads right-to-left
- Progress bars: fill from right to left
- Breadcrumbs: separator arrows flip direction

**shadcn/ui RTL compatibility:**
- Most shadcn components are RTL-compatible with `dir="rtl"` on root
- Test all components explicitly in RTL before deployment
- Known issues: some third-party radix-ui components need manual RTL style overrides — document these as a maintained list

## 5.18 Frontend Scalability

**As the feature set grows:**
- Feature folders are self-contained — adding a new feature (e.g., "polls") requires no changes to existing features
- Shared components in `components/shared/` must be generic and not import from feature folders
- Route loaders should be thin: load IDs, pass to hooks — not contain business logic
- API contracts between frontend and backend should be typed via OpenAPI-generated types (use `openapi-typescript` against the NestJS Swagger output)

**Performance:**
- All route-level code-splitting by default in TanStack Start
- Heavy dependencies (map SDK, chart library) loaded lazily on first use
- Image optimization: use next-gen formats (WebP) with lazy loading and blur placeholders
- Bundle budget: track bundle size in CI; flag any PR that increases main bundle by > 20KB

---

# Himma — Implementation Plan (Part 2: Sections 6–10)

---

# SECTION 6 — BACKEND ARCHITECTURE

## 6.1 Module Boundaries

NestJS modules map directly to domain boundaries from the schema. Each module owns its entities, services, controllers, and event handlers.

```
src/
├── modules/
│   ├── auth/                   ← JWT, sessions, refresh tokens
│   ├── users/                  ← User CRUD, profile, role management
│   ├── authorities/            ← Authority CRUD, membership, verification
│   ├── locations/              ← Cities, neighborhoods, geo feature management
│   ├── cases/                  ← Case lifecycle, status machine, analysis, requirements
│   │   ├── cases.module.ts
│   │   ├── cases.controller.ts
│   │   ├── cases.service.ts
│   │   ├── case-analysis.service.ts
│   │   ├── case-updates.service.ts
│   │   ├── case-verifications.service.ts
│   │   └── case-requirements.service.ts
│   ├── initiatives/            ← Initiative lifecycle, participants, authorities
│   ├── contributions/          ← Contributions, deliveries, approval workflow
│   ├── resources/              ← Resource catalog, currencies
│   ├── files/                  ← File upload, storage, polymorphic links
│   ├── notifications/          ← Notification dispatch, preferences
│   ├── analytics/              ← Aggregated queries, KPIs, exports
│   ├── geo/                    ← Geo feature processing, validation, bulk ops
│   └── admin/                  ← Platform admin operations, moderation
├── shared/
│   ├── guards/                 ← Auth, role, authority-membership guards
│   ├── decorators/             ← CurrentUser, AuthorityContext, Public
│   ├── interceptors/           ← Audit logging, response transform
│   ├── filters/                ← Global exception filter
│   ├── pipes/                  ← Validation pipe (class-validator)
│   └── events/                 ← Event bus definitions
└── infrastructure/
    ├── database/               ← Prisma service, transaction helper
    ├── storage/                ← S3/MinIO file storage adapter
    ├── queue/                  ← BullMQ queue setup
    ├── cache/                  ← Redis cache setup
    └── mail/                   ← Email service adapter
```

## 6.2 Domain Organization — Case Module In Depth

The Case module is the most complex. Its internal service split:

**CasesService:** CRUD, status transitions, pagination, filtering. Owns the status machine — all status changes go through this service, which validates legal transitions and creates the corresponding CaseUpdate record in the same transaction.

**CaseAnalysisService:** Create/retrieve analyses. Triggers AI analysis via an async queue job. The `isLatest` flag is managed here — when a new analysis is created, the previous one's `isLatest` is set to false atomically.

**CaseUpdatesService:** Read-only for most callers. Write access only from within CasesService, CaseVerificationsService, and the initiative creation flow. This ensures the audit trail is never written directly by API consumers.

**CaseVerificationsService:** Handles verification workflow. Validates that the reviewer has the required role. Updates verification status. Triggers status change on the parent case (which goes through CasesService status machine).

**CaseRequirementsService:** Manages the resource requirements for a case. Enforces unique constraint per `[caseId, resourceId]`. Handles bulk update (replace all requirements) in a single transaction.

## 6.3 Status Machine

The case status machine is a core business rule and must be explicitly implemented as a transition map:

```typescript
// Conceptual — implement as a typed map, not actual code here
CaseStatusTransitions = {
  open:           → [under_review, archived]
  under_review:   → [open, verified, rejected, archived]
  verified:       → [planned, archived]
  planned:        → [in_progress, archived]
  in_progress:    → [resolved, archived]
  resolved:       → []           // terminal
  rejected:       → [open]       // can be resubmitted
  archived:       → []           // terminal
}
```

Any attempt to transition to an illegal state returns a 422 with a descriptive error. This validation is also surfaced in the frontend (disable illegal transition buttons).

## 6.4 Authorization Strategy

**Three-layer authorization:**

**Layer 1 — Authentication guard:** Verifies JWT. Applied globally except on explicitly public routes (decorated with `@Public()`).

**Layer 2 — Role guard:** Checks `user.role`. Applied at controller or handler level via `@Roles('admin')` or `@Roles('user', 'admin')`.

**Layer 3 — Resource-level authorization:** Checks ownership or membership. Implemented inside services (not guards) because it requires database access.

Examples of resource-level rules:
- A user can only edit their own cases (unless admin)
- An authority member can only manage their authority's cases and initiatives
- An authority admin can manage authority membership; a member cannot
- A contribution can only be approved by an authority admin or platform admin
- A geo feature can only be updated by an authority member assigned to the related initiative

**Authority context:** A dedicated `AuthorityContextGuard` extracts the `authorityId` from the request (URL param or header) and verifies the current user is a member. Attaches the authority context to the request object. All authority-scoped operations use this context, preventing cross-authority data access.

## 6.5 Validation Architecture

- **class-validator + class-transformer** on all DTOs
- Global `ValidationPipe` with `whitelist: true` (strip unknown properties), `forbidNonWhitelisted: true`, `transform: true`
- DTOs are the source of truth for API input shape — shared schema types are NOT used (frontend and backend define independently, synchronized via OpenAPI)
- Custom validators for:
  - `IsCityExists`: validates `cityId` FK exists in DB
  - `IsNeighborhoodInCity`: validates neighborhood belongs to given city
  - `IsValidGeoJSON`: validates geometry JSON before storage
  - `IsResourceExists`: validates `resourceId` FK
  - `IsValidStatusTransition`: validates case status transition is legal

## 6.6 Background Jobs (BullMQ)

| Queue | Job | Trigger | Description |
|---|---|---|---|
| `analysis` | `RunAIAnalysis` | Case created/updated | Sends case data to AI service, stores result as CaseAnalysis |
| `notifications` | `SendNotification` | Various events | Dispatches in-app + email/push notifications |
| `files` | `ProcessUpload` | File uploaded | Generates thumbnails, extracts metadata, virus scan |
| `geo` | `ProcessGeoFeature` | GeoFeature created | Validates geometry, computes center coordinates if absent |
| `reports` | `GenerateAnalyticsReport` | Scheduled (daily) | Pre-compute analytics aggregations and cache |
| `cleanup` | `CleanOrphanFiles` | Scheduled (weekly) | Remove uploaded files not linked to any entity |

**Job failure strategy:** All jobs have retry with exponential backoff (3 retries). Failed jobs after max retries are moved to a dead-letter queue visible in admin analytics.

## 6.7 Event-Driven Opportunities

NestJS EventEmitter (or Redis Pub/Sub for multi-instance) handles decoupled side effects:

| Event | Emitted by | Listeners |
|---|---|---|
| `case.created` | CasesService | NotificationService, AnalysisQueue |
| `case.status_changed` | CasesService | NotificationService, CaseUpdatesService |
| `case.verified` | CaseVerificationsService | NotificationService |
| `initiative.created` | InitiativesService | NotificationService, CaseUpdatesService |
| `participant.joined` | InitiativesService | NotificationService |
| `contribution.approved` | ContributionsService | NotificationService |
| `contribution.delivered` | ContributionsService | NotificationService |
| `file.uploaded` | FilesService | FileProcessingQueue |

This keeps services decoupled. CasesService does not import NotificationService. CasesService emits events; NotificationsService listens and acts.

## 6.8 Audit Logging

Every write operation is logged via an `AuditInterceptor` (or explicitly within services for complex multi-step operations):

**Audit log record:**
- `actorId`: user ID
- `actorRole`: role at time of action
- `authorityId`: if action was performed in authority context
- `action`: `CREATE`, `UPDATE`, `DELETE`, `STATUS_CHANGE`, `APPROVE`, `REJECT`, etc.
- `entityType`: `case`, `initiative`, `contribution`, etc.
- `entityId`: target entity ID
- `previousState`: JSON snapshot of state before change (for UPDATE/DELETE)
- `newState`: JSON snapshot after change
- `ipAddress`: for admin actions
- `timestamp`

Audit logs are **append-only**. No update or delete operations on audit log table. Stored in a separate `audit_logs` table (not in Prisma schema currently — must be added).

## 6.9 File Handling Strategy

**Upload flow:**
1. Frontend requests a pre-signed upload URL from `/files/upload-url`
2. Backend generates a pre-signed URL to S3/MinIO, creates a `File` record with `status: pending`
3. Frontend uploads directly to S3/MinIO (bypasses backend for large files)
4. Frontend notifies backend of completion at `/files/:id/confirm`
5. Backend marks file as `status: ready`, queues `ProcessUpload` job
6. Frontend creates `FileLink` record via the domain endpoint (e.g., `POST /cases/:id/files`)

**File types:** Images (JPEG, PNG, WebP), PDF, video (MP4). Enforced at upload-URL generation time.

**File size limits:** Images: 10MB. PDF: 20MB. Video: 100MB.

**Storage:** S3-compatible (Hetzner Object Storage, AWS S3, or MinIO for on-premise). Never store files in the database.

**CDN:** Files served via CloudFront or equivalent CDN for performance. Original S3 bucket is private; all access goes through pre-signed URLs or CDN.

**Thumbnails:** Generated by the `ProcessUpload` job for images. Stored alongside originals as `_thumb_300.webp` variants.

## 6.10 Geo-Feature Processing

Geometry is stored as JSON text in `geometryJson`. The backend must:

1. **Validate on creation:** Parse and validate that `geometryJson` conforms to GeoJSON spec for the declared `geometryType`
2. **Extract center:** If `centerLat`/`centerLng` are not provided, compute them from the geometry (centroid for polygons, midpoint for polylines, coordinate for points)
3. **Bounding box:** Optionally compute and cache bounding box for spatial filtering (can be stored as additional columns)
4. **Spatial queries:** For now, use PostgreSQL `@>` JSON operators for simple queries. If scale demands it, add a `PostGIS` extension and migrate `geometryJson` to a proper `geometry` column — this migration path must be planned from the start even if not implemented in MVP

**PostGIS migration path:** The `geometryJson` approach is a pragmatic early decision. The schema should include a comment documenting that this column should be migrated to `ST_GeomFromGeoJSON` when PostGIS is enabled. The `IsValidGeoJSON` validator ensures data quality for that future migration.

## 6.11 Transactional Boundaries

Prisma transactions are used for:

- Case status change + CaseUpdate creation (atomic)
- Initiative creation + CaseUpdate creation (atomic)
- Contribution approval + CaseUpdate note creation (atomic)
- File upload confirmation + FileLink creation (atomic)
- Setting `isLatest = false` on previous analysis + creating new analysis (atomic)

NestJS service methods that span multiple tables use `prisma.$transaction([...])` for simple sequential operations, or interactive transactions (`prisma.$transaction(async (tx) => {...})`) for conditional logic.

**Rule:** Any operation that must either fully succeed or fully fail is wrapped in a transaction. Any operation that "would be nice to be atomic" but is not catastrophic if partially applied is NOT wrapped (prefer eventual consistency for these via events/jobs).

## 6.12 CQRS Opportunities

Full CQRS is overkill for MVP. However, the pattern is valuable for:

**Separate read models for:**
- Dashboard KPIs (pre-aggregated, cached, refreshed via scheduled job)
- Authority case queue (optimized query with specific column subset, no full entity)
- Public case listing (denormalized, includes city/neighborhood names inline)
- Map geo features (returns only geometry + status + caseId, no full case)

Implement these as dedicated query services (e.g., `CaseDashboardQueryService`) rather than adding complexity to the primary `CasesService`. They read from the same Prisma models but use highly optimized `select` clauses and are cached in Redis.

## 6.13 Notification Architecture

**Notification types:** In-app, email, push (future).

**In-app notifications:** Stored in a `notifications` table (to be added to schema):
- `userId`, `type`, `title`, `body`, `entityType`, `entityId`, `readAt`, `createdAt`

Delivered via WebSocket subscription (Socket.IO or NestJS WebSockets) for real-time in-app delivery. Fallback: polling on notification bell click.

**Email notifications:** Queued via `notifications` BullMQ queue. Use a transactional email provider (Resend or Sendgrid). Templates in Arabic. Rate-limited per user (max 1 email per event type per hour to prevent flooding during bulk operations).

**Notification preferences:** Users can configure which notification types they receive via email vs in-app. Preferences stored as JSON on user record (or separate `notification_preferences` table).

## 6.14 Search/Indexing

**MVP search:** PostgreSQL full-text search using `tsvector` on `cases.title`, `cases.description`, `initiatives.title`. Add GIN index on tsvector column.

**Future search (V2):** Meilisearch or Elasticsearch for:
- Multi-language Arabic text search with proper tokenization
- Fuzzy search
- Geo-bounded search
- Faceted filters on case type, status, city

**Indexing strategy:** On case create/update, queue a search index sync job. Do not synchronize search index in the request/response cycle.

---

# SECTION 7 — COMPLETE USER JOURNEYS

## Journey 1: Case Reporting Journey

**User intent:** Report a civic problem I just observed (broken streetlight, garbage, damaged road).

**Emotional state:** Motivated but impatient. Has limited time. May be standing on the street. Wants this done quickly.

**Journey flow:**

**Step 1 — Entry**
- User taps "أبلغ عن قضية" FAB (floating action button) on landing, map, or citizen dashboard
- Screen: Create Case Step 1 (Basic Info)
- Fields: Title (required), Type (dropdown: tree_planting, cleaning, road_repair, other), Description (optional textarea)
- UX note: Title field auto-focused. Keyboard appears immediately. Type selector uses large icon tiles, not dropdown, on mobile. Description is expandable, collapsed by default.

**Step 2 — Location**
- Screen: Create Case Step 2 (Location)
- User selects city (required, defaulted to their profile city if set)
- User selects neighborhood (required, auto-loaded from city selection)
- Map drawing field appears: user draws a point, polyline, or polygon on the map
- If device has GPS, "استخدم موقعي الحالي" button drops a point at device location
- Multiple geo features can be added (e.g., mark multiple problem spots)
- UX note: Map drawing input is the pre-built component. Integration: receive GeoJSON output from the component and store as a GeoFeature record.

**Step 3 — Media & Submit**
- Screen: Create Case Step 3 (Photos + Submit)
- File upload: optional. Grid of add-photo buttons. Max 5 photos.
- Priority: defaulted to `medium`, user can upgrade to `high` or `urgent` with explanatory text (e.g., "عاجل — يهدد السلامة")
- Review summary: shows title, type, location name, number of attachments
- Submit button: "إرسال البلاغ"
- Validation: title + city + neighborhood + at least one geo feature required

**On success:**
- Screen: Confirmation
- Shows: Case ID, summary, "تم إرسال بلاغك بنجاح. سيتم مراجعته من قِبل الجهة المختصة"
- CTA: "متابعة القضية" (links to case detail) + "إبلاغ عن قضية أخرى"
- Push notification request (mobile): prompted here if not already granted
- Background: CaseUpdate created (`type: created`), AI analysis job queued

**Edge cases:**
- Offline on step 3: Store in IndexedDB, show "سيتم الإرسال عند استعادة الاتصال" banner. Auto-submit on reconnect.
- Duplicate detection: Backend checks for cases in same neighborhood with same type in last 7 days. Show warning, not block: "قد تكون هذه المشكلة مُبلَّغاً عنها بالفعل. هل تريد الاستمرار؟" with link to similar case.

**Failure handling:**
- Validation errors: Inline, field-level, Arabic messages
- Server error: "حدث خطأ أثناء إرسال بلاغك. بياناتك محفوظة — يرجى المحاولة مرة أخرى"

**Mobile considerations:** All three steps must be fully functional with software keyboard open. Image upload uses native camera intent or file picker. Map drawing on mobile uses pinch-to-zoom and touch drawing.

---

## Journey 2: Authority Review Journey

**User intent:** Process the incoming case queue, triage new cases, and move actionable ones forward.

**Emotional state:** Operational mode. Efficient. May have dozens of cases to process. Values speed over UI elegance.

**Journey flow:**

**Step 1 — Queue View**
- Screen: Authority Cases Queue
- Sees: Table of cases filtered to authority's jurisdiction (city + neighborhood match)
- Columns: Priority badge, Case ID, Title, Type, Neighborhood, Submitted by (anonymized or name), Date, Status
- Default sort: priority desc, date asc (most urgent + oldest first)
- Filters: type, status, neighborhood, date range — persistent in session
- Unreviewed cases highlighted with a subtle border or background tint

**Step 2 — Case Triage**
- User clicks a case row → opens Review Case page (not modal, full page)
- Screen: Review Case
- Sees: Full case detail — title, description, type, priority, location, photos, geo feature map, submitter info
- Also sees: AI analysis (if available, shown as a card with confidence score)
- Action bar: "قبول للمراجعة" (move to under_review), "رفض" (reject with reason), "إحالة" (transfer to another authority — V2 feature)
- Status change to `under_review` is immediate, visible in the timeline

**Step 3 — Analysis Review**
- If AI analysis present: review estimates (people, cost, duration, confidence). Can accept or override.
- Can add manual analysis: form with same fields, method set to `manual` or `hybrid`
- Analysis summary is used in initiative planning later

**Step 4 — Requirements Definition**
- Screen section or sub-page: Resource Requirements
- Add resources required for this case (tools, equipment, materials from Resource catalog)
- Specify quantity needed for each
- This step feeds into initiative resource planning

**Step 5 — Decision**
- Approve path: → sets status to `verified` after verification (see Journey 3)
- Reject path: modal with required reason field. Reason is saved as `rejectionReason` on the case AND as a CaseUpdate record. Citizen receives notification with reason.

**Validation points:**
- Cannot move to `verified` without a CaseVerification record with `status: verified`
- Cannot create initiative without case being in `verified` status
- Rejection requires non-empty `rejectionReason`

**Empty state:** "لا توجد قضايا جديدة في قائمتك" with explanation that new cases will appear here as citizens report issues in the authority's area.

**Mobile considerations:** Authority users are desk-based primarily. Mobile access for case review is secondary. Table is replaced by card list on mobile. Core triage actions (accept/reject) must be accessible on mobile.

---

## Journey 3: Verification Journey

**User intent:** Formally verify that a case is legitimate, appropriately prioritized, and ready for planning.

**Emotional state:** Methodical. This is a consequential action that triggers the planning phase.

**Journey flow:**

**Step 1 — Verification Queue**
- Accessible from Authority sidebar: "التحقق"
- Lists cases in `under_review` status awaiting verification
- Each row shows: case summary, analysis confidence, requirements defined (yes/no)

**Step 2 — Verification Review**
- Screen: Verification detail (embedded in Review Case page as a tab or section)
- Reviewer sees: case content, analysis, requirements, geo features on map
- Required action: decide `verified`, `rejected`, or `needs_more_info`
- If `needs_more_info`: notes field explaining what is missing. Case stays in `under_review`. Citizen receives notification.
- If `verified`: CaseVerification record created. Case status transitions to `verified`. CaseUpdate created.
- If `rejected`: as per review journey, with required reason.

**Edge cases:**
- Multiple verification records possible (e.g., revised after `needs_more_info`). Only most recent matters for status. `isLatest` pattern (similar to CaseAnalysis) should be considered here.
- A case can be re-verified after a `needs_more_info` response from the citizen.

---

## Journey 4: Initiative Creation Journey

**User intent:** Create a structured execution plan for a verified case.

**Emotional state:** Planning mode. This is organizational work. User has authority context.

**Journey flow:**

**Step 1 — From Case**
- From the Review Case page (verified case), authority user clicks "إنشاء مبادرة"
- OR from Initiatives list, click "مبادرة جديدة" and search for a verified case

**Step 2 — Initiative Details**
- Screen: Create Initiative (multi-section form)
- Sections:
  - **الأساسيات:** Title (pre-filled from case title), Description, Status (defaults to `planning`)
  - **الجدول الزمني:** Scheduled date, Start datetime, End datetime
  - **اللوجستيات:** Target participants (number), Meeting point (free text + map point)
  - **الميزانية:** Required budget (optional), Currency (dropdown of currencies)
  - **المنطقة الجغرافية:** Geo features (pre-populated from case, can add/remove/modify)

**Step 3 — Authority Assignment**
- Can assign other authorities as co-contributors to this initiative
- Each assigned authority has an optional role description

**Step 4 — Review & Publish**
- Review all details
- Status: `planning` (draft, not visible to public volunteers yet)
- "نشر المبادرة" changes status to `active` — this makes it discoverable and joinable

**On creation:** CaseUpdate created (`type: initiative_created`). Citizen who reported the original case receives notification.

**Validation:**
- Cannot create initiative on a non-verified case
- Start date must be after scheduled date
- End date must be after start date
- Target participants must be > 0

---

## Journey 5: Volunteer Participation Journey

**User intent:** Find and join an initiative I can contribute to in my area.

**Emotional state:** Enthusiastic, wants to help. Possibly discovers via map or initiative list.

**Journey flow:**

**Step 1 — Discovery**
- Via Explore Map: sees initiative zone markers, clicks one, sees preview card with "انضم الآن"
- Via Initiatives list: filters by city/neighborhood, sees date and participant count

**Step 2 — Initiative Detail Review**
- Screen: Public Initiative Detail
- Sees: title, description, linked case (public summary), location (map), date/time, meeting point, current participant count vs target, contributing authorities, contribution needs

**Step 3 — Join**
- Authenticated: "انضم للمبادرة" button → participant status set to `joined` → success toast
- Unauthenticated: button triggers login/register flow with `returnTo` pointing back to initiative

**Step 4 — Confirmation**
- Notification sent before event (24h and 2h reminders)
- Participant can add to calendar (ICS export)
- On event day: "تأكيد الحضور" option may be added (check in feature — V2)

**After event:**
- Participant status updated by authority to `attended` or `absent`
- Participant sees participation record in "مشاركاتي" with outcome

**Edge cases:**
- Initiative is full (participants at target): show "المبادرة ممتلئة. يمكنك الانضمام للقائمة الاحتياطية" (waitlist — V2)
- Initiative is cancelled: participant receives notification, status set to `cancelled`
- User tries to join twice: button changes to "ملغِ الانضمام" (leave option)

---

## Journey 6: Contribution Journey

**User intent:** Contribute resources or money to an initiative I care about.

**Emotional state:** Generous intent. Wants to know their contribution matters and reaches its destination.

**Journey flow:**

**Step 1 — From Initiative Detail**
- Section: "المساهمات المطلوبة" shows requirements (from CaseRequirements/initiative needs)
- User sees: resource type, quantity needed, quantity pledged so far (progress bar)
- Clicks "تبرع" or "ساهم"

**Step 2 — Contribution Form**
- Type: resource or financial
- If resource: select from required resources list, enter quantity
- If financial: enter amount, select currency
- Notes: optional message
- Submit: "تقديم مساهمتي"

**Step 3 — Awaiting Approval**
- Contribution status: `pledged`
- User sees in "مساهماتي": status badge "بانتظار الموافقة"
- Authority reviews and approves/rejects

**Step 4 — Approval Notification**
- If approved: status → `approved`. Notification: "تمت الموافقة على مساهمتك"
- If rejected: status → `rejected` with reason. Notification includes rejection reason.

**Step 5 — Delivery**
- User (or authority field operator) records delivery: ContributionDelivery created with quantity/amount delivered
- If partially delivered: status → `partially_delivered`
- If fully delivered: status → `delivered`
- Receiving authority member can confirm receipt: `receivedByUserId` set on delivery record

**UX notes:**
- Progress bar on initiative page updates in real-time after contributions are approved
- Multiple delivery records can exist per contribution (staged delivery)
- Financial contributions: no actual payment processing in MVP — this is a tracking system, not a payment gateway. Payment happens off-platform.

---

## Journey 7: Delivery Tracking Journey

**User intent (authority field operator):** Record that resources/materials have been received and confirm delivery.

**Journey flow:**

**Step 1 — Contribution Detail (Authority view)**
- Screen: Initiative Contributions tab
- List of approved contributions
- Each row: contributor, type, resource/amount, status badge

**Step 2 — Record Delivery**
- Click contribution row → Delivery modal
- Fields: delivered quantity (if resource), delivered amount (if financial), date, notes, photos (optional)
- Submit: creates ContributionDelivery record, sets `receivedByUserId` to current user

**Step 3 — Partial Delivery Handling**
- If delivered quantity < pledged quantity: status → `partially_delivered`
- Can add multiple delivery records over time
- When total delivered = total pledged: status automatically updates to `delivered`

**UX note:** Delivery records are append-only. Cannot delete a delivery record. Can add correction notes on subsequent deliveries.

---

## Journey 8: Admin Moderation Journey

**User intent:** Review flagged content, verify authorities, and maintain platform quality.

**Emotional state:** Focused, authoritative. This person has full platform visibility and significant power.

**Journey flow:**

**Moderation Queue:**
- Screen: Moderation
- Items: flagged cases (spam/duplicate), pending authority verifications, suspended user appeals
- Each item shows: entity type, flagging reason, actor info, created date
- Actions: Approve, Reject, Request info, Escalate (for complex cases)

**Authority Verification:**
- Authority registers and is in `unverified` state
- Admin receives notification, opens authority detail
- Reviews: name, type, contact info, website, city/neighborhood scope
- Verifies identity through off-platform means (document review — process is external)
- Action: "تحقق من الجهة" → sets `isVerified: true`, `verifiedAt`
- Authority receives notification: "تم التحقق من جهتك. يمكنكم الآن إدارة القضايا والمبادرات"

**User Moderation:**
- Can suspend (`isActive: false`) a user with documented reason
- Suspended user sees: "تم تعليق حسابك. تواصل مع الدعم لمزيد من المعلومات"
- All moderation actions logged in audit trail

---

# SECTION 8 — SCREEN-BY-SCREEN PLANNING

## PUBLIC SCREENS

### Screen: Landing Page (الصفحة الرئيسية)

**Purpose:** Convert visitors into reporters, volunteers, or engaged followers. Communicate platform credibility.

**Layout:** Full-width sections, no sidebar.

**Sections:**
1. **Hero:** Large map background showing case/initiative clusters in a real city. Headline: "همة — معاً نبني مجتمعات أفضل". Sub-headline: brief value prop (2 lines max). Two CTAs: "أبلغ عن مشكلة" (primary) + "استكشف الخريطة" (secondary).
2. **Live Statistics bar:** Active cases in your city / Completed initiatives / Volunteers joined — pulls from public aggregation API. Refreshes every 60s.
3. **How It Works:** 3-step visual flow (أبلغ → راجع → شارك) with icons. No text walls.
4. **Recent Initiatives:** 3 card grid. Each card: initiative title, city, date, participant count, status badge.
5. **Recent Cases:** 3 cards showing verified/in-progress cases. Public-safe info only.
6. **Participating Authorities:** Logo strip of verified authorities. Trust signal.
7. **CTA Section:** Full-width colored band. "هل تريد أن تكون جزءاً من الحل؟" + register button.

**Empty states:** N/A — landing page always has content (fallback to placeholder data if no cases exist yet).

**Mobile behavior:** All sections single-column. Hero map becomes full-width. CTA buttons full-width. Statistics bar scrolls horizontally.

**RTL:** All text right-aligned. Icon flows follow RTL reading order (icon on right of text).

---

### Screen: Explore Map (استكشف الخريطة)

**Purpose:** Primary discovery interface for public users — see what's happening geographically.

**Layout:** Full-screen map with collapsible side panel.

**Map layers:**
- Case clusters (colored by status): open=gray, verified=blue, in_progress=yellow, resolved=green
- Initiative zones (polygon overlays, semi-transparent): planning=purple, active=teal, completed=muted
- Toggle: Cases / Initiatives / Both

**Side panel (collapsible, opens from right in RTL):**
- Filter controls: city selector, case type checkboxes, status filter, date range
- Filtered list below filters: cards for visible-area entities, updates as map moves
- Clicking a card: map centers on entity, info popup appears

**Map popups:** On feature click:
- Case popup: title, type badge, status badge, neighborhood, "عرض التفاصيل" button
- Initiative popup: title, date, participant count, "الانضمام" button (if authenticated)

**Empty state:** "لا توجد قضايا في هذه المنطقة. كن أول من يُبلِّغ عن مشكلة!" + "أبلغ الآن" button

**Loading:** Map tiles load from SDK. Data points appear as they load — no blocking spinner.

**Mobile behavior:** Side panel becomes bottom drawer. Map is full-screen. Drawer slides up to show list. Bottom sheet snap points: peek (showing just filter tags), half-open (list), full (filters + list).

**Permissions:** Public map shows all public cases (`isPublic: true`). Authority operational layers are not visible here.

---

### Screen: Public Case Detail (تفاصيل القضية)

**Purpose:** Allow anyone to see the full history and status of a public case.

**Layout:** Two-column (desktop): main content left (RTL: right), sidebar right (RTL: left). Single column mobile.

**Main content sections:**
- Case header: title, type badge, status badge, priority badge, neighborhood + city
- Description
- Timeline (CaseUpdate records, public-safe: hides internal notes)
- Photos gallery (FileLink images where `ownerType: case`)
- Map (geo features for this case)
- Initiative section (if initiative exists): links to initiative, shows status

**Sidebar:**
- Submitted: relative date
- Last updated: relative date  
- Authority handling: authority name + type (if assigned and public)
- Related cases: same neighborhood + type (V2)
- Share buttons

**Empty states:** If no updates yet: "هذه القضية في انتظار المراجعة. سيتم تحديثها قريباً"

**Permissions:** Only `isPublic: true` cases are accessible. Private cases show 404 to unauthenticated users.

---

### Screen: Public Initiatives (المبادرات)

**Purpose:** Browse active community initiatives and find ways to participate.

**Layout:** Filter bar + card grid.

**Filters:** City, type (linked to case type), date (upcoming/past), status (active/planning/completed)

**Card grid:** 3 columns desktop, 2 tablet, 1 mobile. Each card:
- Cover image (first file linked to initiative, or fallback illustration)
- Authority logo + name
- Initiative title
- Date + time
- Location (city, neighborhood)
- Participant progress bar (joined/target)
- Status badge
- "انضم" / "عرض التفاصيل" CTA

**Empty state:** "لا توجد مبادرات في هذه المنطقة حالياً" + map CTA to explore other areas

**Mobile:** Card list single-column. Sticky filter bar at top with horizontal scroll.

---

### Screen: Initiative Details (تفاصيل المبادرة)

**Purpose:** Full initiative view for public participants and authority coordinators.

**Layout:** Same two-column as Case Detail.

**Main content:**
- Header: title, status badge, linked case (with status)
- Date, time, duration
- Meeting point (map with point marker + address text)
- Description
- Initiative area map (geo features with status)
- Participating authorities (logo list)

**Sidebar:**
- Participants: count + progress bar. Avatar stack of latest joiners.
- "انضم للمبادرة" primary CTA
- Contributions section: resource needs with progress bars, "ساهم" CTA
- Organizer authority info

**Authority view adds:** Participant management tab, contribution approval tab, geo status update controls.

---

## AUTH SCREENS

### Screen: Login (تسجيل الدخول)

**Layout:** Centered card, max-width 400px, vertically centered.

**Fields:** Email, Password, "تذكرني" checkbox

**Primary action:** "تسجيل الدخول"

**Secondary:** "هل نسيت كلمة المرور؟" (link), "إنشاء حساب جديد" (link)

**Error states:** "البريد الإلكتروني أو كلمة المرور غير صحيحة" — never specify which field is wrong (security).

**Loading state:** Button shows spinner, text changes to "جارٍ تسجيل الدخول..."

**Post-login redirect:** To `returnTo` param if present, else to citizen dashboard.

---

### Screen: Register (إنشاء حساب)

**Fields:**
- Full name (required)
- Email (required, unique validation)
- Password (required, strength indicator)
- Phone (optional)
- City (dropdown, required)
- Neighborhood (dropdown, optional, loaded from city)

**Terms:** Checkbox "أوافق على شروط الاستخدام وسياسة الخصوصية" (required)

**Primary action:** "إنشاء الحساب"

**Post-register:** Email verification sent. Redirect to verification waiting screen with resend option.

---

### Screen: Onboarding (التهيئة الأولية)

**Purpose:** First-run experience after email verification. Collects missing profile info and explains features.

**Steps:**
1. Welcome + platform intro (30-second explanation, skippable)
2. Location confirmation (city/neighborhood, pre-filled from registration, can change)
3. Notification preferences (in-app, email checkboxes per event type)
4. "ابدأ رحلتك" → redirect to dashboard

---

## CITIZEN SCREENS

### Screen: Citizen Dashboard (لوحتي)

**KPI cards (row 1):**
- قضاياي المفتوحة: count with sparkline (7-day trend)
- مشاركاتي النشطة: count
- مساهماتي المعلقة: count

**Recent activity (row 2 left):**
- Last 5 case updates on user's cases
- Last 3 initiative updates for joined initiatives

**Upcoming initiatives (row 2 right):**
- Next 3 initiatives the user has joined with countdown timers

**Map snapshot (row 3):**
- Mini map showing user's reported cases as colored pins

**Empty state (new user):** "أهلاً وسهلاً! ابدأ بالإبلاغ عن أول قضية في حيّك." + "أبلغ الآن" CTA + "استكشف المبادرات" secondary CTA

---

### Screen: My Cases (قضاياي)

**Layout:** Filter bar + data table / card list (toggle).

**Columns (table):** Type icon, Title, Neighborhood, Status badge, Priority badge, Created date, Updates count

**Filters:** Status, Type, Date range

**Row actions:** View, Edit (if status = open), Share

**Empty state:** "لم تُبلِّغ عن أي قضية بعد." + "أبلغ عن قضيتك الأولى" CTA

---

### Screen: Create Case (إبلاغ عن قضية)

Covered in detail in Journey 1. Three-step wizard with progress indicator at top.

**Progress indicator:** 3 numbered steps, current step highlighted. Back button always available. Draft saved between steps.

---

### Screen: Case Detail (Citizen view — تفاصيل قضيتي)

**Same as public case detail PLUS:**
- Full timeline including internal notes (if case belongs to user)
- Edit option (if status = open)
- "ماذا يحدث الآن؟" explanation banner if status = under_review (explains what happens next)
- Rejection reason prominently displayed if status = rejected

---

## AUTHORITY SCREENS

### Screen: Authority Dashboard (لوحة تحكم الجهة)

**Row 1 — Priority KPIs:**
- قضايا بانتظار المراجعة: count + "عرض القائمة" link
- قضايا متأخرة (> 7 days in under_review): count, red if > 0
- مبادرات نشطة: count
- مساهمات بانتظار الموافقة: count

**Row 2 — Action items:**
- Left panel: Top 5 cases by priority (urgent first). Each row: case title, type, days waiting, quick-action buttons (Accept, Reject)
- Right panel: Today's initiatives with participant count

**Row 3 — Analytics:**
- Case status distribution (donut chart)
- Weekly case intake vs. resolution (bar chart)

**Row 4 — Operational map:**
- Map showing all active initiative zones with color-coded geo feature statuses

---

### Screen: Authority Cases Queue (صندوق القضايا)

**Layout:** Data table with advanced filters.

**Columns:** Priority (sortable), Case ID, Title (truncated with tooltip), Type, Neighborhood, Reporter (username), Submitted date, Days waiting (computed), Status

**Filter bar:** Type, Status (multi-select), Neighborhood (multi-select), Priority (multi-select), Date range, "Only unreviewed" toggle

**Bulk actions:** Select multiple → "تغيير الحالة" (status change), "إحالة" (reassign — V2)

**Row click:** Opens Review Case page (full page, not modal).

**Keyboard shortcut:** `j`/`k` to navigate rows, `Enter` to open, `a` to accept, `r` to reject (power user UX).

---

### Screen: Review Case (مراجعة القضية)

**Layout:** Full-width, no sidebar interference. Back button to queue.

**Header:** Case title, ID, status badge, priority badge. Actions: Accept/Reject/Verify in prominent action bar.

**Tabs:**
1. **تفاصيل القضية:** Full case info, photos gallery, map with geo features
2. **التحليل:** AI/manual analysis card. "إضافة تحليل يدوي" button.
3. **المتطلبات:** Resource requirements list. "إضافة متطلب" button.
4. **التحقق:** Verification form (reviewer decision).
5. **السجل:** Full CaseUpdate timeline.

**Action bar (sticky bottom on mobile):**
- "قبول" → triggers under_review status change (if currently open)
- "رفض" → opens rejection modal with reason field
- "تحقق" → opens verification form (if in under_review)

---

### Screen: Initiative Planning (تخطيط المبادرة)

As described in Journey 4. Multi-section form with:
- Details section
- Timeline section  
- Geo features section (uses pre-built map drawing component)
- Budget section
- Authority assignment section

Preview mode shows how the initiative will appear publicly before publishing.

---

### Screen: Resource Planning (الموارد المطلوبة)

**Purpose:** Manage the resource requirements catalog for cases and initiatives.

**Layout:** Two panels. Left (RTL: right): resource catalog. Right (RTL: left): requirements for selected case/initiative.

**Resource catalog:** Filterable list of all Resources (type, category). Search by name.

**Requirements panel:** Drag-and-drop to add resources from catalog to requirements. Edit quantity. Remove. Notes field per requirement.

---

### Screen: Verification Queue (قائمة التحقق)

**Layout:** Table of cases awaiting verification (status = under_review).

**Columns:** Priority, Case ID, Title, Type, Neighborhood, Analysis confidence score, Requirements defined (yes/no), Days waiting.

**Sort default:** Priority desc, days waiting desc.

**Clicking row:** Opens Review Case page at the Verification tab.

---

## ADMIN SCREENS

### Screen: Global Dashboard (لوحة القيادة)

**Purpose:** Platform health at a glance.

**KPIs:**
- Total users (active, new today)
- Total cases (by status distribution)
- Total initiatives (active, completed this month)
- Pending moderation items
- Verified vs unverified authorities
- Platform health score (custom: % of cases resolved within SLA)

**Charts:**
- Case intake trend (30 days)
- Resolution rate trend
- City-wise activity heatmap
- User registration trend

---

### Screen: User Management (إدارة المستخدمين)

**Table:** ID, Name, Email, City, Role, Active/Suspended, Registration date, Last seen, Authority memberships count.

**Actions per row:** View profile, Suspend/Activate, Change role (careful — admin-only action), View audit log for user.

**Bulk actions:** Suspend, Activate, Export CSV.

---

### Screen: Authority Management (إدارة الجهات)

**Table:** ID, Name, Type badge, City, Verified (yes/no badge), Member count, Active initiatives count, Creation date.

**Actions:** View detail, Verify/Unverify, Suspend, View members, View audit log.

**Authority Detail Modal/Page:** Full authority info, member list, case and initiative counts, verification history.

---

### Screen: Moderation (الإشراف)

**Queue types (tabs):** Flagged Cases | Pending Authority Verifications | User Reports | System Alerts

**Flagged case row:** Case title, flag reason, flagged by (if user-reported), date. Actions: Dismiss flag, Archive case, Escalate.

**Actions are destructive — always require confirmation dialog with brief reason field.**

---

### Screen: Audit Logs (سجل التدقيق)

**Table:** Timestamp, Actor (user + role), Action type, Entity (type + ID), Summary, IP address.

**Filters:** Actor, Action type, Entity type, Date range, IP address.

**Non-destructive:** Read-only. No actions available on audit log rows.

**Export:** CSV export of filtered results.

---

### Screen: Geo Management (إدارة المناطق الجغرافية)

**Purpose:** Admin tool for cleaning up bad geometry, managing city/neighborhood taxonomy.

**Sections:**
- City list: CRUD for cities (slug auto-generated from name)
- Neighborhood list: CRUD for neighborhoods per city
- Geo feature review: list of pending geo features with validation status. Admin can view on map and mark invalid ones for cleanup.

---

# SECTION 9 — ARABIC STATIC CONTENT STRATEGY

## 9.1 Tone Guidelines

The platform should speak with the voice of a trusted, modern civic institution — not cold bureaucracy, not casual social media. Think of it as a knowledgeable, warm colleague who takes civic issues seriously and treats users as capable adults.

**Tone characteristics:**
- **Professional but human:** Use natural Arabic, not formal government language
- **Active voice:** "أرسل بلاغك" not "يُمكن إرسال البلاغ"
- **Direct:** "أكمل بياناتك" not "يُرجى التكرم بإكمال البيانات"
- **Empathetic in error states:** Never blame the user
- **Celebratory on success:** Acknowledge the civic act meaningfully

## 9.2 Button Labels

| Action | Label |
|---|---|
| Submit report | أبلغ عن قضية |
| Continue | التالي |
| Back | السابق |
| Save | حفظ |
| Save draft | حفظ كمسودة |
| Cancel | إلغاء |
| Confirm | تأكيد |
| Delete | حذف |
| Edit | تعديل |
| View details | عرض التفاصيل |
| Join initiative | انضم للمبادرة |
| Leave initiative | إلغاء الانضمام |
| Contribute | ساهم |
| Approve | قبول |
| Reject | رفض |
| Verify | تحقق |
| Assign | إسناد |
| Create initiative | إنشاء مبادرة |
| Publish | نشر |
| Save as draft | حفظ كمسودة |
| Export | تصدير |
| Filter | تصفية |
| Clear filters | مسح الفلاتر |
| Search | بحث |
| Upload photo | رفع صورة |
| Use my location | استخدم موقعي |
| Confirm delivery | تأكيد التسليم |

## 9.3 Status Labels

**Case Status:**
| Enum | Arabic Label | Color |
|---|---|---|
| open | مفتوحة | Gray |
| under_review | قيد المراجعة | Blue |
| verified | تم التحقق | Teal |
| planned | مخططة | Purple |
| in_progress | قيد التنفيذ | Amber |
| resolved | تم الحل | Green |
| rejected | مرفوضة | Red |
| archived | مؤرشفة | Gray (muted) |

**Case Priority:**
| Enum | Arabic Label | Color |
|---|---|---|
| low | منخفضة | Gray |
| medium | متوسطة | Blue |
| high | عالية | Amber |
| urgent | عاجل | Red |

**Initiative Status:**
| Enum | Arabic Label |
|---|---|
| planning | في مرحلة التخطيط |
| active | نشطة |
| completed | مكتملة |
| cancelled | ملغاة |

**Participant Status:**
| Enum | Arabic Label |
|---|---|
| joined | انضم |
| confirmed | مؤكد |
| attended | حضر |
| absent | غائب |
| cancelled | ألغى |

**Contribution Status:**
| Enum | Arabic Label |
|---|---|
| pledged | تعهد |
| approved | مقبولة |
| partially_delivered | تسليم جزئي |
| delivered | تم التسليم |
| rejected | مرفوضة |
| cancelled | ملغاة |

## 9.4 Empty States

| Screen | Empty state message | CTA |
|---|---|---|
| My Cases (new user) | لم تُبلِّغ عن أي قضية بعد. ساعد في تحسين مجتمعك بالإبلاغ عن أول مشكلة. | أبلغ الآن |
| Case Queue (authority) | لا توجد قضايا جديدة في قائمتك حالياً. | — |
| Participations (volunteer) | لم تنضم إلى أي مبادرة بعد. استكشف المبادرات القريبة منك. | استكشف المبادرات |
| Contributions | لا توجد مساهمات بعد. كن أول المساهمين في هذه المبادرة. | ساهم الآن |
| Notifications | لا إشعارات جديدة لديك. ستصلك التحديثات هنا. | — |
| Analytics (no data) | لا توجد بيانات كافية بعد. ستظهر التحليلات مع نمو النشاط. | — |
| Search results (no match) | لا توجد نتائج مطابقة لبحثك. جرّب كلمات بحث مختلفة. | — |
| Moderation queue (clear) | ممتاز! لا توجد عناصر تتطلب مراجعتك الآن. | — |

## 9.5 Error Messages

| Scenario | Arabic message |
|---|---|
| Required field missing | هذا الحقل مطلوب |
| Invalid email | يرجى إدخال بريد إلكتروني صحيح |
| Password too short | كلمة المرور يجب أن تكون 8 أحرف على الأقل |
| Email already registered | هذا البريد الإلكتروني مسجل مسبقاً |
| Wrong credentials | البيانات المدخلة غير صحيحة |
| Upload failed | فشل رفع الملف. يرجى المحاولة مرة أخرى |
| File too large | حجم الملف كبير جداً. الحد الأقصى هو 10 ميجابايت |
| Invalid file type | نوع الملف غير مدعوم |
| Session expired | انتهت جلستك. يرجى تسجيل الدخول مرة أخرى |
| No permission | ليس لديك صلاحية للقيام بهذا الإجراء |
| Server error | حدث خطأ غير متوقع. يرجى المحاولة لاحقاً |
| Network error | تعذّر الاتصال. يرجى التحقق من الإنترنت |
| Case not found | لم يتم العثور على القضية المطلوبة |
| Illegal status transition | لا يمكن تغيير الحالة في الوضع الحالي للقضية |
| Rejection requires reason | يرجى إدخال سبب الرفض |

## 9.6 Confirmation Dialogs

**Reject case:**
```
عنوان: رفض القضية
نص: هل أنت متأكد من رفض هذه القضية؟ سيتم إشعار صاحبها بقرارك.
حقل: سبب الرفض (مطلوب) [textarea]
أزرار: رفض القضية (أحمر) | إلغاء
```

**Archive case:**
```
عنوان: أرشفة القضية
نص: سيتم نقل هذه القضية إلى الأرشيف ولن تكون نشطة. هل تريد الاستمرار؟
أزرار: أرشفة | إلغاء
```

**Suspend user:**
```
عنوان: تعليق الحساب
نص: سيتم تعليق حساب [اسم المستخدم] ولن يتمكن من تسجيل الدخول.
أزرار: تعليق الحساب (أحمر) | إلغاء
```

## 9.7 Success Messages

| Action | Success message |
|---|---|
| Case submitted | تم إرسال بلاغك بنجاح! سنُشعرك بأي تحديثات. |
| Initiative joined | تم انضمامك للمبادرة. سنذكّرك قبل موعدها. |
| Contribution submitted | تم تقديم مساهمتك. تنتظر الموافقة من المنظمين. |
| Case verified | تم التحقق من القضية بنجاح. |
| Initiative published | تم نشر المبادرة وأصبحت متاحة للعامة. |
| Delivery confirmed | تم تأكيد التسليم وتحديث حالة المساهمة. |
| Profile updated | تم تحديث ملفك الشخصي بنجاح. |
| Authority verified | تم التحقق من الجهة. يمكنهم الآن البدء في العمل. |

## 9.8 Civic-Oriented CTA Text

- "كن جزءاً من الحل"
- "ساهم في تغيير مجتمعك"  
- "بلاغك يصنع فرقاً"
- "معاً نبني مدينة أفضل"
- "تطوّع وشارك في المبادرات القريبة منك"
- "تبرّع بما تستطيع — كل مساهمة تُحدث فرقاً"
- "تابع التقدم وشاهد نتائج عملك"

---

# SECTION 10 — MAP UX STRATEGY

## 10.1 Map SDK Choice

Recommended: **Mapbox GL JS** or **MapLibre GL JS** (open-source alternative). Both support:
- Arabic right-to-left map labels
- Custom vector tiles
- GeoJSON layer overlays
- Drawing tools (via Mapbox Draw or custom equivalent)
- Mobile touch events

The pre-built map drawing component integrates with one of these. Ensure the integration contract is: component outputs GeoJSON FeatureCollection or Feature, receives existing GeoJSON for editing mode.

## 10.2 Point / Polyline / Polygon Workflows

**Point (for localized issues):**
- User taps the map to place a point
- Point marker appears with drag handle for precision adjustment
- "استخدم موقعي" button snaps to GPS location
- Use for: single-location reports, meeting points, specific infrastructure (one streetlight, one pothole)

**Polyline (for linear features):**
- User taps to add vertices along a line
- Double-tap or "إنهاء الرسم" to close
- Snapping to existing road geometry (future enhancement via Mapbox Snap plugin)
- Use for: road repairs, sidewalk issues, pipeline routes

**Polygon (for area features):**
- User taps to define polygon vertices
- Last click snaps to first point to close
- Fill is semi-transparent to show map beneath
- Use for: park cleanup zones, flooded areas, contaminated regions

**Mode switching:** Toolbar above the map (in the drawing component). Clear mode labels in Arabic: "نقطة" / "خط" / "منطقة". Switch mode → previous drawing is preserved or replaced based on context (case allows multiple features; meeting point allows only one point).

## 10.3 Damaged-Area Marking

For road damage, flooding, or degraded areas:
- Use polygon with distinctive styling (cross-hatched fill or red tint)
- Severity selector (low/medium/high) can be associated with each polygon
- Field operators use polygon tool in field update mode to mark completed sub-areas

## 10.4 Multi-Geo-Feature Handling

A single case or initiative can have multiple geo features (e.g., 3 specific trees to plant, 2 road sections to repair).

**UX:**
- After drawing a feature, user can click "إضافة موقع آخر" to add another
- Each feature gets a numbered label on the map (1, 2, 3...)
- Feature list appears below the map: ordered list with geometry type icon, brief notes, delete button
- Drag-to-reorder in the list (affects `sortOrder` — V2)

**For initiatives:** Each geo feature has its own `GeoFeatureStatus`. Field operators see the list of features and can update each independently.

## 10.5 Geo Status Visualization

**Color coding for GeoFeatureStatus on operational map:**
| Status | Color | Pattern |
|---|---|---|
| pending | Gray (#9CA3AF) | Solid |
| in_progress | Amber (#F59E0B) | Pulsing animation |
| completed | Green (#10B981) | Solid |
| skipped | Gray (#D1D5DB) | Dashed border |

**Legend:** Always displayed when geo features are shown. Fixed position on map (bottom-left in LTR = bottom-right in RTL).

## 10.6 Initiative Execution Zones

When an initiative has polygon features, the map shows:
- Semi-transparent fill for the overall initiative zone
- Sub-areas (if multiple polygons) with individual status colors
- Meeting point marker (distinct pin type — flag icon)
- Progress indicator overlay: "3 من 7 مناطق مكتملة" (3 of 7 zones completed)

## 10.7 Clustering

For public map with many cases:
- Use marker clustering for cases at same location or close proximity
- Cluster bubble: count of cases inside. Color driven by highest-priority case in cluster.
- Click cluster: zoom in to expand
- At max zoom: individual markers shown with status colors

**Cluster thresholds:**
- < 50m distance at current zoom: cluster
- Click cluster at same zoom level → open side panel listing clustered cases

## 10.8 Filtering on Map

Map filter bar (compact, above or overlaying map):
- Case type: icon toggle buttons (tree, cleaning, road, other)
- Status: multi-select pills
- Date range: compact date picker

Filters apply to both map markers AND the side panel list simultaneously. Filter change triggers API call to `/geo/features` endpoint with filter params.

## 10.9 Mobile Map UX

**Critical mobile constraints:**
- No hover states — all interactions are tap-based
- Tap targets minimum 44×44px
- Drawing toolbar on mobile: floating over map, collapsible to minimize map obscuring
- Pinch-to-zoom enabled, palm rejection for accidental map gestures during drawing
- Double-tap to place point (single tap reserved for map panning)

**Mobile drawing mode:**
- Full-screen map takes over
- Minimal UI: only the drawing toolbar and a "تم" (Done) button
- After drawing: return to the form with the geo feature listed below the map

**Mobile popup:** Instead of map popups (too small on mobile), tapping a marker opens a bottom sheet with the entity preview. Bottom sheet is swipeable up for full detail.

## 10.10 Geo Editing

When editing an existing case or initiative (authorized users only):
- Existing geo features shown in editable mode
- Click feature → editing handles appear (vertices draggable)
- Can delete a feature and replace it
- Can add new features to an existing set

**Geo editing permissions:**
- Case creator can edit geo features while case is `open`
- Authority members can edit geo features on cases they're reviewing
- Initiative creator can edit initiative geo features
- Admin can edit all geo features

## 10.11 Geo Validation

Backend validation for all submitted geometry:
- Must be valid GeoJSON (parseable, correct type for declared `geometryType`)
- Must not be empty (zero-vertex polygon, zero-length polyline)
- Must have coordinates within plausible bounds (not in the middle of the ocean for a city-scoped platform)
- Point: valid lat/lng range
- Polygon: must be closed (first = last coordinate), minimum 3 distinct points
- Polyline: minimum 2 distinct points

**Frontend preview:** Before submission, render the geometry on a preview map for the user to confirm. "هل هذا هو الموقع الصحيح؟" with edit and confirm buttons.

## 10.12 Public vs Operational Map Layers

**Public map layers:**
- Case points/polygons (public cases only, status-colored)
- Initiative zones (active initiatives only)
- City/neighborhood boundary overlays (optional toggle)

**Operational map layers (authority members only):**
- All cases including non-public
- Geo feature status colors (for execution tracking)
- Team assignment overlays (which authority is handling which area)
- Heatmap of unresolved cases

**Admin map layers:**
- All of the above plus suspended/rejected content
- Geo features with validation errors highlighted

---

# Himma — Implementation Plan (Part 3: Sections 11–17)

---

# SECTION 11 — DATA VISUALIZATION STRATEGY

## 11.1 Dashboard KPI Cards

All dashboards use a consistent KPI card component with:
- **Metric:** Large number, Arabic numeral format (use `Intl.NumberFormat('ar-SA')`)
- **Label:** Descriptive Arabic label (2-4 words max)
- **Trend:** ↑ or ↓ with percentage change vs last period (7d default), color-coded
- **Sparkline:** 7-point mini line chart showing trend shape
- **Link:** Full number is clickable, goes to the relevant filtered list

**Example KPIs per role:**

*Citizen Dashboard:*
- Open Cases / Active Participations / Pending Contributions

*Authority Dashboard:*
- Queue Depth / Overdue Cases / Active Initiatives / Pending Contributions / Case Resolution Rate (%)

*Admin Dashboard:*
- Total Active Users / New Cases (today) / Cases Resolved (this month) / Moderation Queue / Platform Resolution Rate

## 11.2 Case Status Distribution Chart

**Type:** Donut chart  
**Library:** Recharts (already available in React ecosystem)  
**Data:** Count of cases per status for the current authority's scope (city + neighborhood)  
**Colors:** Match the status color system from Section 9.3  
**Interaction:** Clicking a segment filters the case list to that status  
**Placement:** Authority dashboard, middle row  

**RTL consideration:** Legend placed below chart (not to the left/right) to avoid RTL confusion with Recharts default legend placement.

## 11.3 Case Intake vs Resolution Trend

**Type:** Grouped bar chart (weekly bars, 8-week window)  
**Bars:** "قضايا جديدة" (intake) vs "قضايا محلولة" (resolved) — two bars per week  
**X-axis:** Week labels in Arabic (e.g., "الأسبوع 1 — مارس")  
**Y-axis:** Count  
**Purpose:** Shows if resolution pace is keeping up with intake. If resolution bars consistently shorter → intervention needed.

## 11.4 Initiative Progress Visualization

**Per-initiative progress (on initiative detail):**
- **Participants bar:** "المشاركون: 23 / 50" — filled bar, green above 70%
- **Contributions bar:** Per resource type and financial — stacked bar showing pledged vs approved vs delivered
- **Geo Completion:** "المناطق: 3 مكتملة من 7" — segmented progress bar, each segment = one geo feature

**Initiative list progress indicator:**
- Compact single bar showing overall completion percentage (derived from geo feature statuses)
- Color: green (> 70%), amber (30-70%), red (< 30%)

## 11.5 Contribution Tracking Charts

**On authority contribution management screen:**

*Contribution status funnel:*
- Pledged → Approved → Delivered
- Funnel chart showing count at each stage
- Drop-off between stages indicates approval bottleneck or delivery failures

*Resource fulfillment by type:*
- Grouped bar: quantity pledged vs quantity delivered per resource type
- Useful for identifying which resources are consistently under-delivered

## 11.6 Operational Analytics (Admin/Authority)

**Case aging heatmap:**
- X-axis: Days since creation
- Y-axis: Case type
- Cell value: Count of cases in that age bucket
- Purpose: Identify stale cases by type

**Authority performance table:**
- Columns: Authority name, Cases assigned, Cases resolved, Avg resolution time, Active initiatives, Resolution rate %
- Sortable, shows relative performance
- Purpose: Platform admin accountability view

## 11.7 Participation Metrics

**Per-initiative:**
- Joined vs Confirmed vs Attended rates (funnel)
- Attended / Total joined = attendance rate
- Displayed after event completion

**Platform-wide:**
- Total volunteers registered
- Total participations recorded
- Avg participations per active volunteer
- Top neighborhoods by volunteer participation

## 11.8 Geo Analytics

**Case density heatmap (admin + authority):**
- Map overlay: intensity of case reporting by geographic cell
- Time slider: see density change over time
- Toggle by case type

**Resolution heatmap:**
- Which areas have highest resolution rates
- Identifies under-served areas

## 11.9 Status Distribution Over Time (Trend)

**Type:** Stacked area chart  
**X-axis:** Time (weekly or monthly)  
**Y-axis:** Case count  
**Areas:** One per status, stacked — shows how the distribution evolves  
**Use case:** Quickly see if cases are being resolved or accumulating in intermediate states

## 11.10 Chart Implementation Notes

**Library choice:** Recharts for all charts (it's RTL-compatible, composable, React-native).

**RTL chart adjustments:**
- All axes must be mirrored for RTL (X-axis starts from right)
- Legend text is Arabic, right-aligned
- Tooltips must appear on the correct side (not obscured by RTL layout)
- Recharts supports `dir` prop on container — test thoroughly

**Performance:** All charts load lazily. Dashboard sections that contain charts are wrapped in `Suspense` with skeleton fallback. No chart renders during initial page load — data fetched in parallel after shell renders.

**Accessibility:** All charts must have `aria-label` descriptions summarizing the data in Arabic. Color schemes must pass WCAG AA contrast for color-blind users — never use color alone to convey meaning (add icons or text labels).

---

# SECTION 12 — ROLES & PERMISSIONS UX

## 12.1 Permission Matrix

| Action | Anonymous | Citizen | Authority Member | Authority Admin | Platform Admin |
|---|---|---|---|---|---|
| View public cases | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create case | ❌ | ✅ | ✅ | ✅ | ✅ |
| Edit own case (open) | ❌ | ✅ | ❌ | ❌ | ✅ |
| View case queue | ❌ | ❌ | ✅ | ✅ | ✅ |
| Change case status | ❌ | ❌ | ✅ | ✅ | ✅ |
| Add analysis | ❌ | ❌ | ✅ | ✅ | ✅ |
| Add verification | ❌ | ❌ | ✅ | ✅ | ✅ |
| Create initiative | ❌ | ❌ | ✅ | ✅ | ✅ |
| Join initiative | ❌ | ✅ | ✅ | ✅ | ✅ |
| Approve contributions | ❌ | ❌ | ❌ | ✅ | ✅ |
| Manage authority members | ❌ | ❌ | ❌ | ✅ | ✅ |
| Verify authorities | ❌ | ❌ | ❌ | ❌ | ✅ |
| Access audit logs | ❌ | ❌ | ❌ | ❌ | ✅ |
| Moderate content | ❌ | ❌ | ❌ | ❌ | ✅ |

## 12.2 How Permissions Appear in UX

**Principle:** Users should never see buttons they cannot click. Permission-gated UI elements are either hidden entirely or replaced with an explanation.

**Method 1 — Hide:** If an action is not available to the user's role at all, the button/link does not exist in the DOM. Examples: "إدارة الجهات" link is not in the citizen sidebar. This is the cleanest approach.

**Method 2 — Explain (contextual):** If an action exists but is unavailable due to current entity state (e.g., can't verify a case that hasn't been reviewed), show the button as disabled with a tooltip: "يجب مراجعة القضية أولاً قبل التحقق منها". Never just "غير متاح".

**Method 3 — Upgrade prompt (future):** If a user tries to do something that requires a higher role or authority membership, show a contextual invitation: "للانضمام كمتطوع رسمي والحصول على صلاحيات إضافية، يمكنك..." (V2).

## 12.3 Authority Context Switching

A user belonging to multiple authorities sees a context switcher at the top of the authority sidebar. Switching context:
- Changes the active authority scope for all data queries
- Persists in session (not permanent — resets on logout)
- Is logged in the audit trail
- Shows a brief confirmation: "أنت تعمل الآن بصلاحيات [اسم الجهة]"

## 12.4 Approval Workflow UX

Contribution approval is the primary multi-step approval in the system.

**Workflow:**
1. Contributor submits → status: `pledged`
2. Authority admin sees in Contributions tab (badge count on nav)
3. Admin opens contribution detail → review amount/resource, notes, contributor info
4. Approve → modal confirms → status: `approved` → contributor notified
5. Reject → modal with required reason → status: `rejected` → contributor notified

**UX rules:**
- Approval action must be one clear button, not buried
- Rejection requires reason (enforced by form validation)
- Both actions trigger a confirmation dialog (consequential actions always confirm)
- Status update is visible immediately after action (optimistic update safe here)

## 12.5 Escalation Rules

If an authority member cannot resolve a case review decision (e.g., ambiguous case that might belong to a different authority):
- They can add a `note` CaseUpdate with internal communication
- They can tag the case with a "يحتاج توضيحاً" marker (not in current schema — add as `tags` field in V2)
- Authority admin is notified (in-app) when a case has been in `under_review` for > X days (configurable SLA)
- Platform admin can see overdue cases across all authorities

---

# SECTION 13 — DESIGN SYSTEM RECOMMENDATIONS

## 13.1 Design Tokens (shadcn/ui + CSS Variables)

shadcn/ui uses CSS custom properties. Define tokens at the `:root` level and override for dark mode at `.dark`. Extend with Himma-specific tokens:

**Color tokens to define beyond shadcn defaults:**
```
--himma-case-open: 156 163 175        /* gray-400 */
--himma-case-review: 59 130 246       /* blue-500 */
--himma-case-verified: 20 184 166     /* teal-500 */
--himma-case-planned: 168 85 247      /* purple-500 */
--himma-case-progress: 245 158 11     /* amber-500 */
--himma-case-resolved: 16 185 129     /* emerald-500 */
--himma-case-rejected: 239 68 68      /* red-500 */
--himma-case-archived: 107 114 128    /* gray-500 muted */

--himma-priority-low: 156 163 175
--himma-priority-medium: 59 130 246
--himma-priority-high: 245 158 11
--himma-priority-urgent: 239 68 68

--himma-map-pending: 156 163 175
--himma-map-progress: 245 158 11
--himma-map-completed: 16 185 129
--himma-map-skipped: 209 213 219
```

**Typography tokens:**
```
--font-arabic: 'IBM Plex Arabic', 'Noto Kufi Arabic', sans-serif
--font-mono: 'IBM Plex Mono', monospace  /* for IDs, codes */
--leading-arabic: 1.75                  /* line height for Arabic body text */
--leading-arabic-tight: 1.5            /* for headings */
```

## 13.2 Spacing System

Extend Tailwind's default spacing scale with no modifications — it's sufficient. However, establish spacing conventions:

- **Page padding:** `px-4 md:px-6 lg:px-8` (responsive horizontal padding)
- **Section gaps:** `space-y-6` between major sections
- **Card padding:** `p-4 md:p-6`
- **Form field gap:** `space-y-4` between fields within a section
- **Table cell padding:** `px-4 py-3`
- **Mobile minimum tap target:** `min-h-[44px]` on all interactive elements

## 13.3 Typography Hierarchy

| Element | Size | Weight | Line Height |
|---|---|---|---|
| Page title (H1) | 24px (text-2xl) | Bold (700) | 1.5 |
| Section heading (H2) | 20px (text-xl) | Semibold (600) | 1.5 |
| Card title (H3) | 16px (text-base) | Semibold (600) | 1.5 |
| Body text | 14px (text-sm) | Regular (400) | 1.75 |
| Caption / meta | 12px (text-xs) | Regular (400) | 1.5 |
| Button text | 14px (text-sm) | Medium (500) | 1 |
| Badge text | 12px (text-xs) | Medium (500) | 1 |

## 13.4 Card Patterns

**Standard entity card:**
```
┌─────────────────────────────────────────┐
│ [Cover Image — 16:9 or solid color]     │
├─────────────────────────────────────────┤
│ [Type Icon] [Status Badge]  [Priority]  │
│ Card Title (2 lines max, ellipsis)      │
│ City • Neighborhood                     │
│ [Timestamp or Date]       [Action btn] │
└─────────────────────────────────────────┘
```

**Compact list card (for mobile case lists):**
```
┌─────────────────────────────────────────┐
│ [Status dot] Title                [›]   │
│ Neighborhood • Type • Date              │
└─────────────────────────────────────────┘
```

**KPI card:**
```
┌──────────────────────┐
│ 42            [icon] │
│ قضايا مفتوحة        │
│ ↑ 12% عن الأسبوع    │
└──────────────────────┘
```

## 13.5 Status Badge System

Consistent pill-shaped badge. Implementation using shadcn `Badge` component variant:

```
Props: status, entity-type
Output: colored pill with Arabic label
Interaction: hover → tooltip with "ما معنى هذا؟" explaining the status
```

**Never** use text only for status — always use the colored pill. Color provides instant scanability.

## 13.6 Priority Indicators

In tables: colored left border on the row (RTL: right border) — 3px solid, color matches priority.

In cards: small colored dot in the top corner (RTL: top-right corner).

In form dropdowns: colored circle before the label.

## 13.7 Timeline Component

Used for CaseUpdate history and activity feeds.

**Structure:**
```
[Date group header: "اليوم" / "أمس" / "12 مارس 2025"]
  [Avatar or Icon] [Actor name]  [Action label]     [Time]
                   [Content text — if present]
                   [Status transition: was → became]
```

- Vertical line connecting items within a date group
- Date group headers use a centered divider style
- Actions have icons: ✏️ for note, ↔️ for status change, ✅ for verification, etc.
- RTL: Avatar on right, content flows left

## 13.8 Form Patterns

**Field group pattern:**
```
[Label — right-aligned in RTL]
[Input / Textarea / Select]
[Helper text — lighter gray]
[Error message — red, icon + text]
```

**Multi-step form pattern:**
- Progress bar at top: numbered steps with connecting line
- Current step: filled circle with step number
- Completed steps: checkmark
- Future steps: empty circle

**File upload field:**
- Dashed border dropzone
- Click to browse or drag-and-drop
- Arabic label: "اسحب الملفات هنا أو انقر للاختيار"
- Accepted formats listed below
- Uploaded files shown as thumbnail grid with remove button (×) on each

## 13.9 RTL Adjustments for shadcn/ui

Documented list of known RTL issues requiring manual fixes:

| Component | Issue | Fix |
|---|---|---|
| Select | Chevron aligns left | `[dir=rtl] .select-trigger > svg { margin-right: auto; margin-left: 0 }` |
| Toast | Appears from left by default | Override position to `bottom-right` (which is RTL's starting corner) |
| Dropdown | Sub-menus open to the right | Use `side="left"` for RTL dropdowns |
| Breadcrumb | Separator arrows face wrong direction | Use DirectionalIcon wrapper |
| Dialog | Close button default position may need RTL override | Check Radix Dialog portal |
| Table | First column left by default | Table has `dir="rtl"` inherited — verify headers align correctly |
| Input | Placeholder may not align right | Set `text-align: right` explicitly |

## 13.10 Mobile Spacing Strategy

On screens < 640px:
- Remove horizontal padding: `px-0` for full-width cards
- Increase bottom nav height to account for iOS safe area: `pb-[env(safe-area-inset-bottom)]`
- All card grids collapse to single column
- Tables replaced by cards (hide table, show card list at sm breakpoint)
- Modals become bottom sheets (full-width, slide up from bottom) — use shadcn Sheet component

## 13.11 Notification Patterns

**In-app notification bell:**
- Badge count: red circle, max "99+"
- Notification panel: right-aligned slide-out panel (RTL: left-aligned), 380px wide on desktop, full-width on mobile
- Items: avatar/icon, text (actor + action in Arabic), timestamp (relative), unread indicator (blue dot)
- Mark all read: link in panel header

**Toast notifications:**
- Position: bottom-left in RTL (which is the "start" corner for Arabic reading)
- Types: success (green), error (red), warning (amber), info (blue)
- Duration: 4 seconds for success/info, persistent for errors (require manual dismiss)
- Multi-line: icon + title + optional description

---

# SECTION 14 — TECHNICAL RISKS & PRODUCT RISKS

## Risk 1: Geo Feature Complexity at Scale

**Risk:** Storing geometry as JSON text works for MVP but will fail at scale. Queries that filter by geographic bounds, find nearby features, or compute intersection will be impossible without PostGIS.

**Severity:** High (if platform reaches city-scale with thousands of features)

**Mitigation:**
- Document the PostGIS migration path in the schema from day one
- Store `centerLat`/`centerLng` consistently — use them for bounding-box filtering as an interim
- Design the geo API endpoints to accept `bbox` filter params even if initial implementation is naive
- Track feature count per city; trigger PostGIS migration when any city exceeds 5,000 features
- Ensure `geometryJson` is valid GeoJSON from the start — migration to `ST_GeomFromGeoJSON` will be clean

## Risk 2: Permission Complexity Explosion

**Risk:** As more roles and authority types are added, the permission matrix becomes unmaintainable. Ad-hoc permission checks in service methods become inconsistent and create security holes.

**Severity:** High

**Mitigation:**
- Implement CASL.js (or NestJS equivalent) as the authorization layer from day one — define abilities declaratively, not in if/else chains
- All permission checks go through the ability layer: never raw role comparisons in service methods
- Write permission tests for every role × action combination as part of the test suite
- Document permission changes in ADRs (Architecture Decision Records)

## Risk 3: Notification Fatigue

**Risk:** Users receive too many notifications (every case update, every participant join, every contribution approval) and start ignoring or disabling them. This undermines the platform's communication effectiveness.

**Severity:** Medium

**Mitigation:**
- Implement notification preferences per user and per event type from the start
- Batch non-urgent notifications (digest mode: "لديك 3 تحديثات جديدة على قضاياك")
- Rate-limit: no more than 3 emails per user per day by default
- Distinguish between transactional (cannot be disabled: account security) and informational (user-controlled)
- A/B test notification copy to improve open rates

## Risk 4: AI Analysis Quality

**Risk:** If the AI analysis feature produces poor quality estimates (bad cost/duration/people estimates), authorities will lose trust in it and ignore it — or worse, make bad decisions based on it.

**Severity:** Medium

**Mitigation:**
- Always show `confidenceScore` prominently alongside analysis
- Mark AI analysis with clear "تحليل ذكاء اصطناعي — مراجعة مطلوبة" label
- Provide easy mechanism for authorities to correct analysis (manual override)
- Track correction rate by analysis type — when correction rate > 40%, retrain the model
- Never auto-set requirements or priority from AI analysis — human must confirm

## Risk 5: Data Integrity on Status Transitions

**Risk:** If the status machine is not enforced consistently, a case could end up in an illegal state (e.g., `resolved` without ever being `verified`). This undermines audit trail integrity.

**Severity:** High

**Mitigation:**
- Status machine is enforced at service layer, not just API layer — direct DB writes bypass the API check
- Database-level triggers (Postgres) as a last-resort enforcement layer (expensive but safe)
- Integration tests for every legal and illegal status transition
- Status transition always wrapped in a transaction with CaseUpdate creation — if the update fails, the status change rolls back

## Risk 6: Duplicate/Spam Case Reports

**Risk:** Users submit duplicate reports for the same location or type, clogging the authority queue with noise.

**Severity:** Medium

**Mitigation:**
- Duplicate detection on case creation: check for similar cases in same neighborhood + type within 7 days
- Surface warning to submitter: "قضية مشابهة قد تكون موجودة بالفعل" with link
- Allow authorities to mark cases as duplicates (links to original) — this is an additional `UpdateType` to add: `marked_duplicate`
- AI analysis can flag likely duplicates as part of its output

## Risk 7: Map UX on Low-End Mobile

**Risk:** Map rendering is expensive. Users on low-end Android devices or in areas with poor connectivity will have degraded map experiences, which is a core UX flow.

**Severity:** Medium

**Mitigation:**
- Implement progressive map loading: show placeholder image while SDK loads
- Offer a non-map list fallback for case/initiative discovery (toggle: map / list)
- Limit the number of geo features rendered at once (cluster aggressively)
- Use lightweight map tiles (vector tiles are smaller than raster)
- Test on mid-tier 2021 Android hardware explicitly

## Risk 8: Initiative Coordination Complexity

**Risk:** As initiatives grow (large events with 100+ participants, multiple authorities, many contributions), coordinating status becomes chaotic. The platform can become a blocker rather than an enabler if it doesn't handle complexity gracefully.

**Severity:** Medium (future)

**Mitigation:**
- Initiative detail page for authority coordinators must aggregate all coordination info (participants, contributions, geo progress) in one screen
- Real-time updates via WebSocket for authority coordinators on initiative day
- Export functionality: participant list to CSV, contribution summary to CSV — for use in offline coordination

## Risk 9: UX Overload for Non-Technical Authorities

**Risk:** Authority users (especially government employees) may be overwhelmed by the feature set and abandon the platform for familiar tools (spreadsheets, WhatsApp).

**Severity:** High

**Mitigation:**
- Limit the visible feature set by default — show advanced features via progressive disclosure
- Contextual inline guides: first-time users of each major flow see a brief overlay tooltip guide (dismissable, never repeats)
- Provide an onboarding guide for authority accounts (can be a Notion doc or in-app tutorial — not a blocker for MVP)
- "Quick actions" mode in the authority sidebar: hide everything except "Cases Queue" and "Active Initiatives" — can be enabled by authority admin

## Risk 10: Scaling the Database at High Volume

**Risk:** At scale, complex joins (case → geo features → initiative → participants → contributions → deliveries) become slow. Naive query patterns will degrade under load.

**Severity:** Medium (future)

**Mitigation:**
- All list endpoints use cursor-based pagination — no offset pagination
- Dashboard queries use pre-aggregated views (refresh via scheduled job, cache in Redis)
- Add DB indexes now for all FK relationships (already partially defined in schema)
- Add `[status, priority]` composite index on cases (already defined)
- Use `select` in all Prisma queries — never `findMany` without specifying fields
- Monitor slow queries from day one using pg_stat_statements
- Plan read replica for analytics queries

---

# SECTION 15 — MVP STRATEGY

## 15.1 MVP Philosophy

The MVP must be operationally useful, not just technically complete. A case reporting feature that works but produces no response from authorities is worse than nothing — it destroys trust. Therefore, the MVP must deliver **at least one full journey end-to-end**: citizen reports → authority reviews → case resolved or initiative created.

## 15.2 MVP Scope (Ship First)

| Feature | Justification |
|---|---|
| User registration + email verification | Identity foundation |
| City/Neighborhood taxonomy (seeded) | Location scope for all entities |
| Case creation (3-step, with map, photos) | Core citizen value |
| Public case listing + map | Transparency foundation |
| Public case detail + timeline | Auditability foundation |
| Authority registration + member management | Operational foundation |
| Authority case queue + review | Authority value |
| Case status machine (all states) | Workflow foundation |
| Case analysis (manual only; AI job enqueued but not required) | Planning support |
| Case requirements | Resource planning |
| Case verification | Trust layer |
| Initiative creation + management | Execution layer |
| Public initiative listing + detail | Community discovery |
| Volunteer participation (join/leave) | Community engagement |
| Contribution pledge + approval | Resource coordination |
| Basic notifications (in-app) | Communication layer |
| Admin: user + authority management | Governance |
| Admin: moderation queue | Content integrity |

## 15.3 Post-MVP / V2 (High Value, Not Blocking)

| Feature | Justification for deferral |
|---|---|
| AI-powered case analysis | Requires model setup + quality validation; manual analysis covers MVP |
| Push notifications (mobile) | In-app notifications sufficient for V1 |
| Contribution delivery tracking | Full delivery workflow adds complexity; pledge + approval is enough for MVP |
| Participant attendance confirmation (check-in) | Operational complexity; join/confirm statuses sufficient |
| Waitlist for full initiatives | Low frequency in early operations |
| Authority case transfer (cross-authority) | Requires cross-authority coordination UI |
| Search indexing (Meilisearch) | Postgres FTS sufficient for early scale |
| Duplicate case detection | Valuable but manual moderation handles this initially |
| Export (CSV/PDF) | Operational nicety, not blocking |
| Mobile app (native) | Web app handles all flows; native app is V2+ |
| Dark mode | Nice-to-have; not civic-critical |
| Analytics advanced (trend charts, geo heatmap) | Basic KPIs sufficient for MVP |

## 15.4 Advanced Platform Capabilities (V3+)

| Feature | Notes |
|---|---|
| PostGIS spatial queries | Required at scale; plan migration path now |
| Real-time map updates (WebSocket) | Authority field coordination at scale |
| Contributor reputation system | Gamification of civic participation |
| Authority performance ratings | Public accountability metrics |
| Multi-language support (additional languages) | Arabic-first is MVP; add others as needed |
| API for third-party integrations | Open civic data API |
| Offline-first PWA | Field operator requirement at scale |

## 15.5 Fastest Path to Operational Usefulness

**Week 1 priority (internal):** Auth, user model, authority model, seeded cities/neighborhoods, case creation backend + API.

**Week 2 priority:** Case creation frontend (3-step form + map integration), public case listing, public map.

**Week 3 priority:** Authority case queue, review case screen, status machine, case updates/timeline.

**Week 4 priority:** Initiative creation, public initiative listing, volunteer join flow.

**End of month 1 target:** One complete journey works. A citizen can report. An authority can review and create an initiative. A volunteer can find and join that initiative.

---

# SECTION 16 — RECOMMENDED DEVELOPMENT PHASES

## Phase 0 — Foundation (Weeks 1-2)

**Goals:** Infrastructure ready. Team can develop features without blocking on setup.

**Deliverables:**
- Repository structure (monorepo or separate frontend/backend repos with shared types)
- NestJS boilerplate integrated with existing boilerplate: Prisma, auth, validation pipe, exception filter, audit interceptor skeleton
- React + TanStack Start boilerplate: RTL configured, shadcn/ui installed, i18n set up, route structure scaffolded
- Shared OpenAPI contract flow established (NestJS Swagger → openapi-typescript)
- Database: base Prisma schema migrated (all tables created)
- Auth module: registration, email verification, login, JWT + refresh token
- File infrastructure: S3/MinIO configured, presigned URL upload flow
- BullMQ: queue infrastructure set up, first job (placeholder)
- CI/CD: deploy pipeline functional (staging environment)
- Seeded data: cities, neighborhoods, resources, currencies (static data)

**UX priorities:** Login, Register, Onboarding screens. Basic layout shells (public, dashboard, authority, admin).

**Backend priorities:** Auth module, Users module skeleton, Locations module (read-only), Resources module (read-only).

**Dependencies:** Infrastructure provisioned (Postgres, Redis, S3, mail provider).

**Risks:** Auth complexity (refresh token rotation, email verification edge cases). Mitigate: use established patterns, test exhaustively.

---

## Phase 1 — Core Case Management (Weeks 3-5)

**Goals:** Full case lifecycle from report to authority review is functional.

**Deliverables:**
- Cases module: full CRUD, status machine, CaseUpdate creation on every transition
- Case creation API + frontend (3-step form, map drawing integration, photo upload)
- Public case listing API + frontend (filter by city, type, status)
- Public case detail + timeline
- My cases (citizen view)
- Cases module: GeoFeature creation and association
- Authority module: case queue API (filtered by city/neighborhood)
- Authority review screen (read-only first pass)
- Basic status transition actions (accept = under_review, reject)
- Case rejection with reason
- Basic in-app notifications: case created (authority notification), status changed (citizen notification)

**UX priorities:** Create Case wizard, Case detail page, Public map (case markers), Authority case queue table.

**Backend priorities:** CasesService with full status machine, CaseUpdatesService, GeoFeature creation, Notification events for case transitions.

**Frontend priorities:** Map drawing component integration, 3-step form architecture, RTL table component, Status badge system.

**Risks:** Map drawing integration complexity. Mitigate: allocate 2 days for integration testing, prepare fallback (coordinate input form if drawing fails).

---

## Phase 2 — Verification & Analysis (Weeks 6-7)

**Goals:** Authority can fully triage, analyze, and verify cases.

**Deliverables:**
- CaseAnalysis module: create manual analysis, retrieve analyses, `isLatest` management
- CaseRequirements module: add/remove/list requirements per case
- CaseVerification module: create verification, status transition to `verified`/`rejected`/`needs_more_info`
- AI analysis queue job (stub/placeholder — actual AI integration can be skipped for MVP)
- Authority review screen: analysis tab, requirements tab, verification tab
- Verification queue screen
- Case status transitions: verified, rejected (full with reason), needs_more_info

**UX priorities:** Review Case page (all tabs), Analysis form, Requirements management, Verification form.

**Backend priorities:** Analysis, verification, requirements services. Status machine tested exhaustively.

**Frontend priorities:** Multi-tab page composition, Analysis display card with confidence score, Requirements list with resource picker.

---

## Phase 3 — Initiatives (Weeks 8-10)

**Goals:** Verified cases can become initiatives. Initiatives are publicly discoverable.

**Deliverables:**
- Initiatives module: creation (from verified case), status machine (planning → active → completed/cancelled)
- Initiative GeoFeature association (copy from case geo features, add new, modify)
- InitiativeAuthority assignment
- Public initiative listing + detail
- Authority initiative management screen
- Citizen volunteer join/leave flow
- Initiative status update (by authority admin)
- InitiativeParticipant management: status progression (joined → confirmed → attended)
- CaseUpdate: `initiative_created` update type on case when initiative is created
- Notifications: initiative published (to case reporter), volunteer joined (to organizer)

**UX priorities:** Initiative creation form (multi-section), Public initiative detail, Join initiative flow, Volunteer participation list.

**Backend priorities:** InitiativesService, InitiativeParticipantService, geo feature status tracking, notifications.

---

## Phase 4 — Contributions (Weeks 11-12)

**Goals:** Resource and financial contributions can be pledged, approved, and tracked.

**Deliverables:**
- Contributions module: create contribution (user or authority), approval workflow
- ContributionDelivery module: record delivery, partial delivery handling
- Contribution listing for initiative (authority view)
- My contributions screen (citizen view)
- Contribution approval/rejection flow (authority admin)
- Delivery recording form
- Notifications: contribution approved, contribution delivered

**UX priorities:** Initiative contribution section, Contribution pledge form, Authority contribution management tab, Delivery confirmation dialog.

**Backend priorities:** ContributionsService, ContributionDeliveryService, approval workflow with notifications.

---

## Phase 5 — Admin & Governance (Week 13)

**Goals:** Platform admin can govern, moderate, and maintain system integrity.

**Deliverables:**
- Admin module: user management (list, view, suspend/activate)
- Admin module: authority management (list, view, verify/unverify)
- Moderation queue: flagged cases, pending authority verifications
- Audit log viewing (read-only table with filters)
- Global analytics dashboard (basic KPIs — case counts by status, user count, initiative count)
- Geo management: city/neighborhood CRUD

**UX priorities:** Admin dashboard, User management table, Authority management table, Audit log table, Moderation queue.

**Backend priorities:** Admin-scoped endpoints with role guard, Audit log query service, Basic analytics aggregation service.

---

## Phase 6 — Analytics & Polish (Week 14-15)

**Goals:** Dashboards are meaningful. UX is polished. Performance is acceptable.

**Deliverables:**
- Authority dashboard: case status distribution chart, intake vs resolution chart
- Citizen dashboard: complete with meaningful KPIs and recent activity feed
- Notification preferences screen
- Email notifications (case status change, contribution approved)
- Map clustering (public explore map)
- Performance audit: slow queries identified and indexed, frontend bundle analyzed
- Accessibility audit: keyboard navigation, screen reader labels, contrast ratios
- Empty state completion: every list/table has a well-designed empty state
- Error state completion: every page has a proper error boundary

**UX priorities:** Dashboard charts, Mobile UX polish pass, Empty states, Error states, Notification preferences.

**Backend priorities:** Redis caching for dashboard queries, Email templates in Arabic, Scheduled cleanup jobs.

---

# SECTION 17 — FINAL ARCHITECTURE RECOMMENDATIONS

## 17.1 Architecture Decisions

**Decision: JSON-stored geometry now, PostGIS later**
- Start with `geometryJson: String` in Prisma
- Store `centerLat`/`centerLng` for all features (compute on insert)
- Document migration path in schema file
- Rationale: PostGIS adds operational complexity. JSON is sufficient for MVP. Migration to proper geometry columns is clean if data is valid GeoJSON from day one.

**Decision: Event-driven side effects, not synchronous chaining**
- All cross-domain side effects (notifications, analysis jobs, audit trailing) happen via events
- Services do not import each other for side-effect purposes
- Rationale: Keeps modules decoupled, allows each side effect to fail independently

**Decision: Server-side session validation (SSR loaders)**
- TanStack Start loaders run server-side, allowing session verification before any data is fetched
- No client-side route protection hacks
- Rationale: Eliminates flash of wrong UI, more secure

**Decision: Cursor-based pagination for all list endpoints**
- Use `cursor` + `take` Prisma pagination pattern
- Return `nextCursor` in API responses
- Rationale: Offset pagination is unreliable when data changes (duplicates/gaps), and cursor-based scales to arbitrarily large datasets

**Decision: Optimistic updates limited to low-risk actions**
- Join/leave initiative, mark notification read → optimistic
- Case status changes, contributions, verifications → server-confirmed only
- Rationale: Incorrect optimistic updates on financial or workflow records cause user confusion

## 17.2 UX Decisions

**Decision: Arabic as the only language for MVP**
- All UI copy, error messages, status labels in Arabic
- No language toggle in V1
- Rationale: Arabic-first audience; adds complexity to V2

**Decision: Mobile-first, not mobile-only**
- Design for 390px wide, then scale up — not the reverse
- Desktop authority view gets additional columns and features; not an afterthought
- Rationale: Citizens are primarily mobile; authority staff are primarily desktop; both must be excellent

**Decision: Progressive disclosure as the default approach**
- Default views show less; users reveal more on demand
- Advanced filters, detailed analytics, full audit trails — all behind one-click expansion
- Rationale: Prevents UX overload for non-technical users while serving power users

**Decision: No infinite scroll — use pagination**
- Case lists, authority queues, admin tables: paginated, not infinite scroll
- Rationale: Infinite scroll loses position on browser back-navigation. Pagination allows bookmarking, sharing URLs, and predictable performance.

## 17.3 Naming Conventions

**Database (already defined in schema):**
- Tables: `snake_case` (enforced by Prisma `@@map`)
- Columns: `snake_case` (enforced by Prisma `@map`)
- Enum values: `snake_case`

**NestJS Backend:**
- Module files: `feature.module.ts`
- Services: `FeatureService`
- Controllers: `FeatureController`
- DTOs: `CreateFeatureDto`, `UpdateFeatureDto`, `FeatureResponseDto`
- Events: `FeatureCreatedEvent`, `FeatureStatusChangedEvent`
- Guards: `AuthGuard`, `RolesGuard`, `AuthorityContextGuard`

**Frontend:**
- Components: `PascalCase` files (`CaseCard.tsx`, `StatusBadge.tsx`)
- Hooks: `useFeatureName` (`useCase`, `useCaseQueue`)
- Stores: `useFeatureStore` (`useAuthStore`, `useUIStore`)
- API modules: `casesApi`, `initiativesApi`
- Route files: `kebab-case` matching URL structure

**API endpoints:**
- RESTful: `/cases`, `/cases/:id`, `/cases/:id/analyses`, `/initiatives/:id/participants`
- Authority-scoped: `/authority/cases`, `/authority/initiatives` (authority context from JWT + guard)
- Admin: `/admin/users`, `/admin/authorities`

## 17.4 Frontend Best Practices

1. **Never put server data in Zustand** — TanStack Query is the server cache. Zustand is UI state only.
2. **Types over any** — Every API response is typed via openapi-typescript generated types. No `any` in production code.
3. **Route loaders are thin** — Load IDs and minimal data in loaders. Use TanStack Query for full data fetching.
4. **CSS logical properties** — Use `margin-inline-start` not `margin-left`. Use `padding-inline-end` not `padding-right`. This ensures RTL correctness without duplication.
5. **Test RTL in Storybook** — Set up a RTL story variant for all shared components.
6. **Error boundaries per section** — Never a single error boundary for the whole page.
7. **Feature flags** — Implement a simple feature flag system (environment variable based for MVP) to deploy incomplete features safely.
8. **Bundle budget enforced in CI** — Set bundle size limits; fail the build if exceeded.

## 17.5 Backend Best Practices

1. **Never skip transactions for multi-table writes** — Status change + CaseUpdate must always be atomic.
2. **Always specify Prisma `select` fields** — Never `findMany` without a select clause in production paths.
3. **Use DTOs for all input** — Never accept `Partial<Entity>` from API consumers.
4. **Whitelist all input properties** — `ValidationPipe` with `whitelist: true` globally.
5. **Centralize the status machine** — One source of truth for valid transitions. Tested independently.
6. **Log all auth decisions** — Failed authorization attempts are logged with actor + resource + reason.
7. **Health check endpoint** — `/health` returns: database connectivity, Redis connectivity, queue connectivity. Used by load balancer.
8. **Graceful shutdown** — Handle SIGTERM: stop accepting requests, drain queue, close DB connections.

## 17.6 API Design Philosophy

- **Resources, not actions:** `/cases/:id/status` is a PATCH, not `/cases/:id/accept`
- **Consistent envelope:** All responses: `{ data, meta?, error? }`. Meta contains pagination info.
- **Consistent error format:** `{ error: { code: string, message: string, details?: [] } }`
- **HTTP semantics:** 200 for success, 201 for create, 204 for delete, 400 for validation, 401 for unauth, 403 for forbidden, 404 for not found, 422 for business logic violation (illegal status transition), 500 for server error
- **Versioning:** `/api/v1/` prefix from day one — enables V2 without breaking clients
- **Swagger:** Auto-generated from decorators. Must be complete and accurate. Used to generate frontend types.

## 17.7 Scalability Considerations

**Horizontal scaling:**
- NestJS API is stateless by design — can run multiple instances behind a load balancer
- Redis is required for shared session state and queue coordination across instances
- WebSocket connections (for real-time notifications) must use Redis adapter (Socket.IO Redis adapter)

**Database scaling:**
- Read replicas for analytics and reporting queries (add Prisma replica datasource when needed)
- Connection pooling: use PgBouncer in transaction mode between NestJS and Postgres
- Caching: Redis cache for dashboard aggregations (TTL: 5 minutes), resource catalog (TTL: 1 hour), cities/neighborhoods (TTL: 1 day)

**CDN:**
- All static assets (JS, CSS, images) served via CDN
- Map tiles served from Mapbox CDN (already handled by SDK)
- User-uploaded files served via CDN (CloudFront or Hetzner CDN)

## 17.8 Maintainability Practices

1. **Feature isolation:** Each feature module owns its code, tests, and types. No cross-feature imports except through shared services.
2. **ADR (Architecture Decision Records):** Every significant architecture decision is documented in `/docs/adr/` with context, decision, and consequences.
3. **Database migration policy:** Every Prisma migration file is reviewed by a senior engineer. No production migrations without review and a rollback plan.
4. **Test coverage requirements:** Unit tests for all service methods. Integration tests for all API endpoints. E2E tests for all complete user journeys (critical paths).
5. **Changelog:** Maintained. Every PR includes a changelog entry.
6. **Dependency audit:** Monthly review of dependency updates. Automate with Dependabot but require human review of major version bumps.
7. **Staging environment parity:** Staging uses production-equivalent infrastructure (same DB version, same queue setup, same file storage).

## 17.9 Anti-Patterns to Avoid

**Backend:**
- ❌ Business logic in controllers — controllers only handle HTTP, delegate to services
- ❌ Raw SQL for anything expressible in Prisma — maintain type safety
- ❌ Catching all exceptions with a generic handler — use typed exception classes
- ❌ Storing credentials, API keys, or PII in logs — audit your log statements
- ❌ Synchronous cross-service HTTP calls within the request cycle for non-critical side effects
- ❌ Letting AI analysis block case creation — always async
- ❌ Deleting anything — use soft delete patterns (archived status) for civic data

**Frontend:**
- ❌ Fetching data in `useEffect` — use TanStack Query for all server state
- ❌ Using `any` type — defeats the purpose of TypeScript
- ❌ Global state for local UI (e.g., modal open state in Zustand)
- ❌ Hardcoded Arabic strings in component files — all strings in i18n translation files
- ❌ Using `px` for spacing that should be responsive — use Tailwind utilities
- ❌ Implementing RTL as an afterthought with transform: scaleX(-1) on the whole page — that's a hack, not a solution
- ❌ Downloading entire user list to filter client-side — always server-side filter/search

**UX:**
- ❌ Blocking the whole UI on a slow API call — load shells first, stream content
- ❌ Showing a blank page instead of a skeleton — always show loading state
- ❌ Generic error messages ("حدث خطأ") — always tell the user what went wrong and what they can do
- ❌ Auto-submitting status changes without confirmation — consequential actions need confirmation
- ❌ Truncating text without tooltip — the user should always be able to see the full content

---

# APPENDIX — Quick Reference Tables

## Case Lifecycle Summary

| Status | Who Can Set It | Triggers |
|---|---|---|
| open | System (on create) | Case created |
| under_review | Authority member, Admin | Authority accepts case |
| verified | Authority member (after verification record), Admin | CaseVerification with verified status |
| planned | System | Initiative created from this case |
| in_progress | Authority member, Admin | Initiative becomes active |
| resolved | Authority member, Admin | Initiative completed + manual confirmation |
| rejected | Authority member, Admin | Decision during review |
| archived | Authority admin, Platform Admin | Manual archival |

## Module Dependency Map

```
AuthModule ← (no internal dependencies)
LocationsModule ← (no internal dependencies)
ResourcesModule ← (no internal dependencies)
UsersModule ← AuthModule, LocationsModule
AuthoritiesModule ← UsersModule, LocationsModule
FilesModule ← UsersModule
CasesModule ← UsersModule, AuthoritiesModule, LocationsModule, FilesModule, ResourcesModule
InitiativesModule ← CasesModule, UsersModule, AuthoritiesModule, FilesModule
ContributionsModule ← InitiativesModule, UsersModule, AuthoritiesModule, ResourcesModule, FilesModule
NotificationsModule ← UsersModule (listen to events from all domain modules)
AnalyticsModule ← CasesModule, InitiativesModule, ContributionsModule (read-only)
AdminModule ← all modules (read + governance actions)
```

## Notification Event Map (MVP)

| Trigger Event | Recipient | In-App | Email |
|---|---|---|---|
| Case created (in authority jurisdiction) | Authority admins | ✅ | ✅ |
| Case moved to under_review | Case creator | ✅ | ❌ |
| Case verified | Case creator | ✅ | ✅ |
| Case rejected | Case creator | ✅ | ✅ |
| Initiative created from case | Case creator | ✅ | ✅ |
| Initiative published | Nearby users (city) | ✅ | ❌ |
| Participant joins initiative | Initiative creator | ✅ | ❌ |
| Event reminder (24h before) | All confirmed participants | ✅ | ✅ |
| Contribution approved | Contributor | ✅ | ✅ |
| Contribution rejected | Contributor | ✅ | ✅ |
| Case resolved | Case creator, participants | ✅ | ✅ |
| Authority verified | Authority admin | ✅ | ✅ |
| Account suspended | Suspended user | ✅ | ✅ |

---

*End of Himma Platform Implementation Plan*  
*Document version 1.0 — Ready for engineering backlog conversion*
