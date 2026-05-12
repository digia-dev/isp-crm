# ISP-CRM – Detailed Implementation Task Plan

---

## Overview

The ISP‑CRM system is a web‑based Customer Relationship Management platform for Internet Service Providers. It digitises the full end‑to‑end workflow from lead capture to service activation, including sales pipeline, presales, survey, work order, installation, BAST, activation, help‑desk, SLA monitoring, reporting, and admin utilities. The goal of this document is to translate the **Product Requirements Document (PRD)** into a concrete, actionable set of technical and non‑technical tasks that can be directly imported into Jira/Linear/GitHub Projects.

---

## Assumptions
| # | Assumption |
|---|------------|
| A‑1 | The system will be built with **React (TypeScript) + Vite** on the frontend and **NestJS (Node.js + TypeScript) + Prisma** on the backend, using **PostgreSQL** as the primary database and **MinIO** for object storage. |
| A‑2 | Email notifications are sent via **SendGrid**; WhatsApp is optional and will fall back to email if the provider is unavailable. |
| A‑3 | All external integrations (maps, geocoding) use open‑source services (OpenStreetMap/Nominatim). |
| A‑4 | The first release (v1) will be deployed on a Linux‑based VM behind **NGINX** with TLS from **Let’s Encrypt**. |
| A‑5 | CI/CD runs on **GitHub Actions** and produces Docker images that are deployed with **Docker‑Compose**. |
| A‑6 | Security hardening follows OWASP Top 10 baseline; additional hardening (CSP, HSTS) will be added in later sprints. |
| A‑7 | The product will be launched in Indonesian language only (multi‑language is out of scope for v1). |
| A‑8 | Legacy data migration is out of scope; import will be performed manually before go‑live. |
| A‑9 | All user roles and permissions are defined in the PRD (see section 5 & 6). |
| A‑10 | Performance targets (≤3 s page load, ≤500 ms API latency) are measured after the first performance testing sprint.

---

## Architecture Notes
- **Client Layer** – SPA built with React, Ant Design UI library, Zustand for state, TanStack Query for data fetching, TipTap for rich‑text fields, Leaflet for map UI.
- **API Gateway** – Nginx terminates TLS, forwards to NestJS API under `/v1`.
- **Application Layer** – Modular services (Auth, CRM, Pipeline, Survey, WorkOrder, BAST, Activation, Helpdesk, Notification, Reporting, AuditLog). Each service is a NestJS module with its own controller, service, and Prisma repository.
- **Database** – PostgreSQL 15+ holds all core entities (Customer, Opportunity, Quotation, Survey, WorkOrder, BAST, Ticket, Document, User, Role, AuditLog). Prisma schema mirrors the ER diagram in PRD sections 10‑11.
- **Cache / Queue** – Redis for session store, rate‑limiting, and BullMQ queue for background jobs (email, WhatsApp, SLA checks, PDF generation).
- **Object Storage** – MinIO bucket `isp-crm-docs` stores uploaded documents and photos.
- **Observability** – Prometheus + Grafana for metrics, Loki for logs, OpenTelemetry instrumentation in services.
- **CI/CD** – GitHub Actions build Docker images, run unit/integration tests, push to registry, and `docker‑compose up -d` on staging.

---

## Epic List
| Epic ID | Epic Name | Description |
|---|---|---|
| E‑001 | Project Bootstrapping & DevOps | Initialise repo, CI/CD, Docker, TLS, monitoring, logging, documentation setup. |
| E‑002 | Core Platform Foundations | Auth, RBAC, user management, global settings, API conventions. |
| E‑003 | Customer & Contact Management | CRM module, customer entity, contact persons, validation, import helpers. |
| E‑004 | Sales Pipeline & Opportunity | Lead handling, opportunity lifecycle, stage transitions, pipeline UI, analytics. |
| E‑005 | Presales & Quotation Engine | Feasibility assessment, quotation generation, approval workflow, PDF generation. |
| E‑006 | Marketing Campaign Management | Campaign creation, audience segmentation, tracking, integration with pipeline. |
| E‑007 | Survey Management | Digital survey forms, GPS capture, photo upload, reviewer workflow, survey‑to‑WO trigger. |
| E‑008 | Work Order & NOC Management | WO creation, assignment (internal/NOC), checklist, status flow, escalation. |
| E‑009 | Installation & BAST Workflow | Installation tracking, BAST drafting, approval, digital signature, activation trigger. |
| E‑010 | Service Activation | Activation checklist, IP assignment, status change, customer notification. |
| E‑011 | Helpdesk & Ticketing | Ticket creation, routing, SLA timers, escalation, CSAT survey. |
| E‑012 | SLA Monitoring & Alerts | SLA timers, breach alerts, dashboard, escalation policies. |
| E‑013 | Notification System | In‑app, email, optional WhatsApp, preferences, retry logic. |
| E‑014 | Document Management & Versioning | Central repository, metadata, versioning, security access. |
| E‑015 | Reporting & Analytics | KPI dashboards, export (PDF/Excel/CSV), scheduled reports. |
| E‑016 | Non‑Functional Requirements | Performance testing, security hardening, scalability, backup & recovery. |
| E‑017 | Inventory & Asset Tracking | Stock management for ONT, routers, and cables linked to Work Orders. |
| E‑018 | NOC Infrastructure Management | OLT/Port management, infrastructure monitoring, and network health dashboard. |
| E‑019 | Administrative Billing & Collections | Invoicing, payment recording, and collection management (Internal only). |

---

## Detailed Task Breakdown

### Epic E‑001 – Project Bootstrapping & DevOps

- [x] **T‑001**: Initialise monorepo with `frontend/` (Vite‑React) and `backend/` (NestJS). *Objective*: Enable independent builds. *Acceptance*: `npm run build` succeeds for both packages. *Priority*: High *Complexity*: 2 *Category*: devops *Status*: Completed
- [x] **T‑002**: Add Dockerfiles for frontend and backend, plus `docker‑compose.yml` with PostgreSQL, Redis, MinIO, Nginx. *Acceptance*: `docker compose up -d` runs all services without errors. *Priority*: High *Complexity*: 3 *Category*: devops *Status*: Completed
- [x] **T‑003**: Configure GitHub Actions workflow: lint, unit tests, build Docker images, push to GitHub Packages. *Acceptance*: CI passes on every push. *Priority*: High *Complexity*: 3 *Category*: devops *Status*: Completed
- [x] **T‑004**: Setup Prometheus + Grafana stack via Docker Compose. *Acceptance*: Metrics from backend appear in Grafana dashboards. *Priority*: Medium *Complexity*: 2 *Category*: monitoring *Status*: Completed
- [x] **T‑005**: Setup Loki for log aggregation, configure NestJS logger to output JSON to stdout. *Acceptance*: Logs searchable in Grafana Loki. *Priority*: Medium *Complexity*: 2 *Category*: logging *Status*: Completed
- [x] **T‑006**: Create project documentation skeleton (`README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`). *Acceptance*: Docs render on GitHub Pages. *Priority*: Low *Complexity*: 1 *Category*: documentation *Status*: Completed
- [x] **T‑007**: Generate self‑signed TLS certificates for local development; configure Nginx to use them. *Acceptance*: HTTPS works locally. *Priority*: Low *Complexity*: 1 *Category*: devops *Status*: Completed

### Epic E‑002 – Core Platform Foundations

- [x] **T‑008**: Implement JWT authentication (login, refresh, logout) with bcrypt password hashing. *Acceptance*: `/v1/auth/login` returns access and refresh tokens; protected endpoints reject unauthenticated requests. *Priority*: High *Complexity*: 3 *Category*: backend/authentication *Status*: Completed
- [x] **T‑009**: Define RBAC model in Prisma (`Role`, `Permission`, `UserRole`). *Acceptance*: API `GET /v1/roles` returns list with permissions; middleware enforces role checks. *Priority*: High *Complexity*: 3 *Category*: backend/security *Status*: Completed
- [x] **T‑010**: Create global settings module (system config, email provider). *Acceptance*: Admin UI can view and edit settings; values persisted in `settings` table. *Priority*: Medium *Complexity*: 2 *Category*: backend/configuration *Status*: Completed
- [x] **T‑011**: Add request validation layer using Zod schemas for all public DTOs. *Acceptance*: Invalid payload returns 400 with detailed error list. *Priority*: High *Complexity*: 2 *Category*: backend/validation *Status*: Completed
- [x] **T‑012**: Implement global error handling middleware (standard error format, stack trace hidden). *Acceptance*: All uncaught errors return conforming JSON error response. *Priority*: High *Complexity*: 2 *Category*: backend/error handling *Status*: Completed
- [x] **T‑013**: Add audit‑log interceptor that records CRUD actions, user ID, entity, before/after diff. *Acceptance*: `audit_logs` table populated for every create, update, delete. *Priority*: High *Complexity*: 3 *Category*: backend/audit *Status*: Completed
- [x] **T‑014**: Frontend: create Auth context, protected routes, token refresh handling. *Acceptance*: Private routes redirect to login when token expired; UI shows logged‑in user name. *Priority*: High *Complexity*: 3 *Category*: frontend/authentication *Status*: Completed

### Epic E‑003 – Customer & Contact Management

- [x] **T‑015**: Design Prisma schema for `Customer` and `ContactPerson` (fields from PRD section 10.1‑10.2). *Acceptance*: `prisma generate` succeeds; migrations created. *Priority*: High *Complexity*: 2 *Category*: database *Status*: Completed
- [x] **T‑016**: Implement CRUD REST endpoints for customers (`/v1/customers`). *Acceptance*: Postman collection can create, read, update, delete customers; validation enforces email uniqueness, required address hierarchy. *Priority*: High *Complexity*: 3 *Category*: backend/crud *Status*: Completed
- [x] **T‑017**: Implement CRUD endpoints for contact persons under a customer (`/v1/customers/:id/contacts`). *Acceptance*: Nested resource works, primary contact flag enforced uniqueness per customer. *Priority*: Medium *Complexity*: 3 *Category*: backend/crud *Status*: Completed
- [x] **T‑018**: Frontend Customer List page with Ant Design Table, filters, global search. *Acceptance*: UI displays paginated list, can filter by status, region, and search by name/email. *Priority*: High *Complexity*: 3 *Category*: frontend/uiux *Status*: Completed
- [x] **T‑019**: Frontend Customer Detail page with tabs (Profile, Contacts, Documents, Activity). *Acceptance*: All tabs load data asynchronously, edit operations respect RBAC. *Priority*: High *Complexity*: 3 *Category*: frontend/uiux *Status*: Completed
- [x] **T‑020**: Import helper script to bulk‑load legacy CSV data into `Customer` table (out of scope for automated migration). *Acceptance*: Script runs without errors, logs number of records imported. *Priority*: Low *Complexity*: 2 *Category*: tooling *Status*: Completed

### Epic E‑004 – Sales Pipeline & Opportunity

- [x] **T‑021**: Prisma schema for `Opportunity` (section 10.3). *Acceptance*: Migration generated. *Priority*: High *Complexity*: 2 *Category*: database *Status*: Completed
- [x] **T‑022**: Implement pipeline stage transition rules (service layer validates required data before moving to next stage). *Acceptance*: API returns 400 if required fields missing (e.g., moving to QUOTED must have generated quotation). *Priority*: High *Complexity*: 3 *Category*: business logic *Status*: Completed
- [x] **T‑023**: REST endpoints for opportunities (`/v1/opportunities`). *Acceptance*: Full CRUD + stage change endpoint works. *Priority*: High *Complexity*: 3 *Category*: backend/crud *Status*: Completed
- [x] **T‑024**: Frontend Kanban pipeline view (drag‑and‑drop) with role‑based permissions. *Acceptance*: Cards can be moved; backend updates stage; visual badge reflects new stage. *Priority*: High *Complexity*: 4 *Category*: frontend/uiux *Status*: Completed
- [x] **T‑025**: Pipeline analytics endpoint (pipeline summary stats). *Acceptance*: Returns counts per stage, total value, conversion rates. *Priority*: Medium *Complexity*: 2 *Category*: reporting *Status*: Completed
- [x] **T‑026**: Unit tests for opportunity service (Jest + supertest). *Acceptance*: 90 % coverage, all business rules verified. *Priority*: High *Complexity*: 2 *Category*: testing *Status*: Completed

### Epic E‑005 – Presales & Quotation Engine

- [x] **T‑027**: Prisma schema for `Quotation` (section 10.4) and related `Document`. *Acceptance*: Migration succeeds. *Status*: Completed
- [x] **T‑028**: Implement feasibility assessment endpoint (`/v1/surveys/:id/feasibility`). *Acceptance*: Returns feasibility enum and notes. *Status*: Completed
- [x] **T‑029**: Quotation generation service: populate template, calculate totals, apply discounts, set expiry date. *Acceptance*: PDF generated, stored in MinIO, `document_id` linked. *Status*: Completed
- [x] **T‑030**: Approval workflow service (state machine) for quotations. *Acceptance*: Approver can approve/reject with mandatory comment; status changes stored. *Status*: Completed
- [x] **T‑031**: Frontend Quotation creation wizard (steps: select opportunity, choose package, set terms, preview PDF). *Acceptance*: Wizard validates input, saves draft, allows submission for approval. *Status*: Completed
- [x] **T‑032**: Email notification for quotation approval/rejection. *Acceptance*: Email sent with PDF attachment; logs in `notifications` table. *Status*: Completed
- [x] **T‑033**: Unit & integration tests for quotation service (including PDF generation mock). *Priority*: High *Status*: Completed

### Epic E‑006 – Marketing Campaign Management

- [x] **T‑034**: Prisma schema for `Campaign` (section 8.5). *Acceptance*: Migration created. *Status*: Completed
- [x] **T‑035**: CRUD endpoints for campaigns (`/v1/campaigns`). *Acceptance*: Campaign can be created with target audience JSON, budget, schedule. *Status*: Completed
- [x] **T‑036**: Campaign lead source integration – when a campaign is active, leads created from its source are tagged with `campaign_id`. *Acceptance*: Lead API records source correctly. *Status*: Completed
- [x] **T‑037**: Frontend Campaign list & detail pages with performance charts (leads generated, conversion). *Acceptance*: Frontend renders with Recharts; backend retrieves data. *Status*: Completed
- [x] **T‑038**: Export campaign report to CSV/Excel. *Acceptance*: CSV downloadable from campaign detail/list. *Status*: Completed

### Epic E‑007 – Survey Management

- [x] **T‑039**: Prisma schema for `SurveyForm` (section 10.5). *Acceptance*: Migration. *Status*: Completed
- [x] **T‑040**: Survey scheduling endpoint (`POST /v1/surveys/schedule`). *Acceptance*: Validates technician/NOC assignment, date not in past. *Status*: Completed
- [x] **T‑041**: Mobile‑friendly survey form component (React Hook Form + Zod) with GPS capture and photo upload (max 10 MB). *Acceptance*: Form saves draft, validates required photos, stores files in MinIO. *Status*: Completed
- [x] **T‑042**: Review & approval endpoint for surveys (`/v1/surveys/:id/approve`). *Acceptance*: Manager can approve/reject with comment; status changes. *Status*: Completed
- [x] **T‑043**: Auto‑generation of Work Order upon survey approval. *Acceptance*: WO created with linked `survey_id`. *Status*: Completed
- [x] **T‑044**: Notification to Surveyor and Customer on schedule/approval events. *Priority*: Medium *Status*: Completed

### Epic E‑008 – Work Order & NOC Management

- [x] **T‑045**: Prisma schema for `WorkOrder` (section 10.6). *Acceptance*: Migration. *Status*: Completed
- [x] **T‑046**: WO creation API with automatic numbering (`WO-YYYY-MM-XXXX`). *Acceptance*: Number follows pattern, race‑condition safe. *Status*: Completed
- [x] **T‑047**: Assignment logic – internal technician vs NOC vendor, respects permissions. *Acceptance*: Only users with proper role can assign. *Status*: Completed
- [x] **T‑048**: Checklist template storage and validation (must be fully filled before completion). *Acceptance*: API rejects completion if checklist incomplete. *Status*: Completed
- [x] **T‑049**: Frontend WO board (Kanban) with status columns, drag‑and‑drop for status changes. *Acceptance*: Status updates persisted, audit log recorded. *Status*: Completed
- [x] **T‑050**: Background job that monitors overdue WO and triggers escalation notifications. *Acceptance*: Alerts appear in notification drawer. *Status*: Completed

### Epic E‑009 – Installation & BAST Workflow

- [x] **T‑051**: Prisma schema for `Bast` (section 10.7). *Acceptance*: Migration. *Status*: Completed
- [x] **T‑052**: BAST draft generation from completed WO (service). *Acceptance*: Draft includes installation data, auto‑fills fields. *Status*: Completed
- [x] **T‑053**: Digital signature component (canvas‑based) for customer and company signatures. *Acceptance*: Captured by technician on-site; signature images stored and linked. *Status*: Completed
- [x] **T‑054**: BAST approval workflow (similar to quotation). *Acceptance*: Status flow DRAFT → PENDING_REVIEW → APPROVED → SIGNED → COMPLETED. *Status*: Completed
- [x] **T‑055**: Notification to Manager when BAST is ready for review/signing. *Priority*: Medium. *Status*: Completed
- [x] **T‑056**: Frontend BAST edit/view page with document preview (PDF.js). *Acceptance*: Users can view, sign, and download final BAST. *Status*: Completed

### Epic E‑010 – Service Activation

- [x] **T‑057**: Activation service that updates `Customer.status` to **ACTIVE** after BAST completion. *Acceptance*: API idempotent, logs activation event. *Status*: Completed
- [x] **T‑058**: Activation checklist UI (technical verification, IP assignment, speed test). *Acceptance*: All fields required before activation. *Status*: Completed
- [x] **T‑059**: Customer notification (email & optional WhatsApp) on activation. *Acceptance*: Message delivered, template uses variables. *Status*: Completed


### Epic E‑012 – SLA Monitoring & Alerts

- [x] **T‑065**: Define SLA rules in configuration table (priority → response/resolution times). *Acceptance*: Configurable via admin UI.
- [x] **T‑066**: Real‑time SLA timer component (React) displayed on ticket and WO pages. *Acceptance*: Visual indicator changes colour based on elapsed time.
- [x] **T‑067**: Escalation workflow: auto‑assign to manager, send escalation notification. *Acceptance*: Escalated tickets appear in manager’s dashboard.

### Epic E‑013 – Notification System

- [x] **T‑068**: Notification table schema (`notification_id`, `user_id`, `type`, `payload`, `status`). *Acceptance*: Records stored, status updates on read.
- [x] **T‑069**: In‑app notification drawer component (WebSocket via Socket.IO). *Acceptance*: Real‑time push of new notifications.
- [x] **T‑070**: service integration (SendGrid) with templating (Handlebars). *Acceptance*: Emails sent with correct subject/content.
- [x] **T‑071**: Optional WhatsApp service wrapper; fallback to email if provider fails. *Acceptance*: Wrapper returns success/failure flag.
- [x] **T‑072**: User preference UI (enable/disable channels per notification type). *Acceptance*: Preferences persisted; system respects them.

### Epic E‑014 – Document Management & Versioning

- [x] **T‑073**: Prisma schema for `Document` (section 10.11). *Acceptance*: Migration.
- [x] **T‑074**: Upload endpoint (`POST /v1/documents`) handling streaming to MinIO, storing metadata, version increment. *Acceptance*: Files stored, version link created.
- [x] **T‑075**: Document version history UI with diff view (metadata comparison). *Acceptance*: User can view previous versions and download.
- [x] **T‑076**: Access control middleware that checks entity‑level permissions before serving document. *Acceptance*: Unauthorized access returns 403.

### Epic E‑015 – Reporting & Analytics

- [x] **T‑077**: Reporting service exposing endpoints for KPI dashboards (sales, conversion, SLA compliance). *Acceptance*: JSON payload matches spec in PRD KPI table.
- [x] **T‑078**: Frontend KPI dashboard with charts (Recharts/ApexCharts) and export buttons. *Acceptance*: Users can export current view to PDF/Excel.
- [x] **T‑079**: Scheduled report generator (cron job) that emails PDF reports to managers daily/weekly. *Acceptance*: Reports emailed on schedule, log entry created.

### Epic E‑016 – Non‑Functional Requirements

- [x] **T‑080**: Load‑testing script (k6) targeting critical endpoints (login, customer list, pipeline). *Acceptance*: Reports show ≤500 ms P95 latency under 100 concurrent users.
- [x] **T‑081**: Security hardening checklist – CSP headers, HSTS, rate limiting, input sanitisation verified by OWASP ZAP scan. *Acceptance*: No high‑severity findings.
- [x] **T‑082**: Horizontal scaling test – run two backend containers behind Nginx, verify session consistency via Redis store. *Acceptance*: Stateless services, session works across instances.
- [x] **T‑083**: Automated nightly backup of PostgreSQL and MinIO bucket, retention 30 days. *Acceptance*: Backup files present, restore test passes.
- [x] **T‑084**: Disaster recovery drill – simulate DB failure, verify failover to backup within RTO ≤4 hours. *Acceptance*: System recovers, data integrity validated.

### Epic E‑017 – Inventory & Asset Tracking

- [ ] **T‑085**: Prisma schema for `InventoryItem` and `StockLog`. *Acceptance*: Migration.
- [ ] **T‑086**: Inventory dashboard for warehouse staff (stock levels, serial number tracking). *Acceptance*: Real-time stock levels visible.
- [ ] **T‑087**: Link inventory to Work Orders – technician selects devices (ONT/Router) used during installation. *Acceptance*: Stock auto-decrements on WO completion.

### Epic E‑018 – NOC Infrastructure Management

- [ ] **T‑088**: Prisma schema for `OLT`, `Splitter`, and `Port`. *Acceptance*: Migration.
- [ ] **T‑089**: Infrastructure visualization (tree view of OLT -> Splitter -> Customer Port). *Acceptance*: NOC can see port utilization.
- [ ] **T‑090**: NOC health dashboard (integration with SNMP/external monitoring tools). *Acceptance*: Alerts from devices appear in dashboard.

## Dependency Map

| Task ID | Depends On |
|---|---|
| T‑001 | – |
| T‑002 | T‑001 |
| T‑003 | T‑002 |
| T‑004 | T‑002 |
| T‑005 | T‑002 |
| T‑008 | T‑003 |
| T‑009 | T‑008 |
| T‑010 | T‑009 |
| T‑011 | T‑010 |
| T‑012 | T‑011 |
| T‑013 | T‑012 |
| T‑015 | T‑013 |
| T‑016 | T‑015 |
| T‑017 | T‑015 |
| T‑018 | T‑016 |
| T‑019 | T‑018 |
| T‑021 | T‑013 |
| T‑022 | T‑021 |
| T‑023 | T‑022 |
| T‑024 | T‑023 |
| T‑025 | T‑023 |
| T‑027 | T‑013 |
| T‑028 | T‑027 |
| T‑029 | T‑028 |
| T‑030 | T‑029 |
| T‑031 | T‑030 |
| T‑032 | T‑031 |
| T‑034 | T‑013 |
| T‑035 | T‑034 |
| T‑036 | T‑035 |
| T‑039 | T‑013 |
| T‑040 | T‑039 |
| T‑041 | T‑040 |
| T‑042 | T‑041 |
| T‑043 | T‑042 |
| T‑045 | T‑013 |
| T‑046 | T‑045 |
| T‑047 | T‑046 |
| T‑048 | T‑047 |
| T‑049 | T‑048 |
| T‑051 | T‑013 |
| T‑052 | T‑051 |
| T‑053 | T‑052 |
| T‑054 | T‑053 |
| T‑057 | T‑054 |
| T‑058 | T‑057 |
| T‑059 | T‑058 |
| T‑060 | T‑013 |
| T‑061 | T‑060 |
| T‑062 | T‑061 |
| T‑063 | T‑062 |
| T‑064 | T‑063 |
| T‑065 | T‑013 |
| T‑066 | T‑065 |
| T‑067 | T‑066 |
| T‑068 | T‑067 |
| T‑069 | T‑068 |
| T‑070 | T‑069 |
| T‑071 | T‑070 |
| T‑072 | T‑071 |
| T‑073 | T‑013 |
| T‑074 | T‑073 |
| T‑075 | T‑074 |
| T‑076 | T‑075 |
| T‑077 | T‑013 |
| T‑078 | T‑077 |
| T‑079 | T‑078 |
| T‑080 | T‑003 |
| T‑081 | T‑080 |
| T‑082 | T‑081 |
| T‑083 | T‑082 |
| T‑084 | T‑083 |

---

## Risk & Mitigation (excerpt from PRD)
| # | Risk | Impact | Mitigation |
|---|------|--------|------------|
| 1 | User adoption resistance (field staff reluctant to use system) | High | Conduct hands‑on training, design simple mobile‑friendly UI, appoint internal champions per division. |
| 2 | Incomplete legacy data import | Medium | Provide data‑cleansing tools, allow manual entry for missing fields, schedule import window before go‑live. |
| 3 | Performance degradation with large data volume | Low/Medium | Index critical columns, implement pagination, use Redis cache for frequent reads. |
| 4 | Data breach due to misconfiguration | High | Security review, automated OWASP ZAP scans, enforce least‑privilege IAM, encrypt sensitive fields at rest. |
| 5 | Scope creep during development | Medium | Freeze requirements after sign‑off, use formal change‑request process, maintain backlog of enhancements. |
| 6 | Server downtime affecting operations | Medium | Deploy health checks, auto‑restart containers, implement failover, SLA monitoring alerts. |
| 7 | NOC staff unfamiliar with web UI | Medium | Provide concise NOC portal, quick‑start guide, support channel. |
| 8 | Mid‑project business process changes | High | Freeze core workflow after sprint 4, communicate impact, adjust backlog only after impact analysis. |
| 9 | Missing master data (packages, areas) at launch | Medium | Pre‑go‑live checklist for master data entry, dedicated data entry sprint. |

---