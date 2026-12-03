# Travellingo Admin — Page Inventory & Build Order

Source of truth: **Travellingo_Admin_Panel_Revised_v2.pdf** (v2.0, 08 Nov 2026) — kept in this folder.
Staff-only, desktop-first, server-enforced RBAC (deny by default).

Legend: ✅ built · 🔜 next · ⬜ planned · 🔒 needs backend endpoint first · ⏳ conditional on a product feature launching

---

## Authentication
- ✅ **Login** — staff email/password, MFA (TOTP) step, account lockout/rate-limit (backend), staff-only gate, role-aware redirect.
- ⬜ Password reset (staff) · session / device management · security event log view.
- 🔒 Re-authentication prompt for sensitive actions (refunds, pricing, deletions, prod toggles, role changes).

## Navigation groups & pages (from §2 of the spec)

### 1. Dashboard
- 🔜 **Overview** — date-range filters (today/7/30/90/custom), users, DAU/WAU/MAU, registrations, geo breakdown, itineraries/drafts/trips/saves/reviews, subscriptions, MRR/ARR, conversion, churn, refunds, AI requests, retention.
- ⬜ **Needs Attention** — moderation queue, failures, flags.
- ⬜ **Business & System KPIs** + “Operations” strip (API availability, 5xx rate, p95 latency, AI success, routing success, queue backlog, last refresh).

### 2. Users & Community
- ⬜ **Users** — search, metadata, suspend/restore (`user.suspend`).
- ⬜ **Reports & Moderation** — reported users/content, moderation actions (`content.hide`, `reports.handle`).
- ⬜ **Feedback & Support** — tickets, flag/escalate.
- ⬜ **Public Itineraries** — review, hide/feature.
- 🔒 **Private Activity (restricted)** — approved-workflow access only; no unrestricted private trips.

### 3. Travel Data
- ⬜ **Places & Destinations** — catalog edit (`catalog.edit`).
- ⬜ **POI Data Quality** — coverage, duplicates, confidence.
- ⬜ **Provider Sync** — Stadia / OSM sync status.
- ⬜ **Maps & Routing** — Valhalla/Stadia health, routing success.

### 4. AI & Features
- ⬜ **AI Management** — provider/config (`ai.configure`).
- ⬜ **Prompt & Model Versions** — versioned prompts/models.
- ⬜ **Feature Analytics** — per-feature usage.
- ⏳ **Live Mode Operations** — when Live Mode ships.

### 5. Business
- ⬜ **Subscriptions & Earnings** — plans, MRR/ARR, churn, refunds (`billing.refund`, re-auth).
- ⬜ **API Costs & Unit Economics** — cross-provider cost analytics (Stadia, AI, Valhalla server).
- ⏳ **Partners (future)** — monetization, when launched.

### 6. Communication
- ⬜ **Announcements** — create/schedule.
- ⬜ **Push / Email Delivery** — delivery status.

### 7. System
- ⬜ **Health & Integrations** — service health, integration status.
- ⬜ **Feature Flags & Settings** — toggles (prod toggles need re-auth).
- ⬜ **Staff Roles** — invite, roles, suspend, sessions, MFA status (`staff.manage`); prevent self-removal of last Owner.
- ⬜ **Audit Log** — immutable action log (`audit.read`).
- ⬜ **Privacy Requests** — export/delete workflows (`privacy.export`).

---

## Roles (client-side convenience; server RBAC is the real gate)
`owner` (all) · `admin` (users, catalog, public content, subscriptions, reports) · `moderator` (reports, public itineraries, reviews) · `support` (search, tickets, safe metadata, flag/escalate — read-only by default).

## Suggested build order (MVP-first, one page at a time)
1. ✅ Login
2. 🔜 App shell — sidebar (7 groups) + top bar + role-aware nav + logout
3. Dashboard · Overview (read-only; wires to existing dashboard endpoints)
4. Users (list/search → detail → suspend)
5. Reports & Moderation
6. Public Itineraries moderation
7. Staff Roles (uses existing staff/permissions endpoints)
8. Audit Log
9. … remaining pages per the groups above, back-filling backend endpoints (🔒) as needed.

> Note: only the backend admin **APIs** exist today — each page is built against those; where an endpoint is missing it’s marked 🔒 and added backend-first.
