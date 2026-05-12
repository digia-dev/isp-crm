---
trigger: always_on
---

# Project Development Rules & Standards — ISP-CRM

## 1. Project Overview
ISP-CRM is a specialized Customer Relationship Management system for Internet Service Providers (ISPs). It manages the entire customer lifecycle from Lead/Prospect capture, Sales Pipeline, Presales/Feasibility, Survey, Work Order, Installation, BAST (Berita Acara Serah Terima), to Service Activation and Helpdesk/Ticketing.

## 2. Product Goals
*   **Digitalization:** 100% of operational processes recorded in the system.
*   **Efficiency:** Reduce onboarding time from 14 days to ≤ 7 working days.
*   **Conversion:** Achieve a lead-to-customer conversion rate of ≥ 35%.
*   **Customer Satisfaction:** Target CSAT score of ≥ 4.2 / 5.0.
*   **Accountability:** Full audit trail for every action and document approval.

## 3. Technical Stack Rules
| Layer | Technology | Rules |
| :--- | :--- | :--- |
| **Frontend** | React (TypeScript) + Vite | Use Functional Components and Hooks. No Class Components. |
| **Backend** | NestJS (TypeScript) | Use Modular Architecture. Enforce strict typing. |
| **Database** | PostgreSQL 15+ | Use Prisma ORM. No raw queries unless performance requires it. |
| **Styling** | Ant Design + Tailwind CSS | Use Ant Design for complex components; Tailwind for layout/spacing. |
| **State Management** | Zustand + TanStack Query | Zustand for global UI state; TanStack Query for server state. |
| **Real-time** | Socket.IO | For in-app notifications and live dashboard updates. |
| **Storage** | MinIO / S3 | For documents (Quotation, BAST, Identity) and photos. |
| **Auth** | JWT + Passport.js | Bearer token strategy. Refresh tokens stored in HTTP-only cookies. |

## 4. Folder Structure Rules (Monorepo Style)
```text
/
├── apps/
│   ├── frontend/             # React SPA
│   │   ├── src/
│   │   │   ├── components/   # Shared UI components
│   │   │   ├── modules/      # Feature-based modules (CRM, Pipeline, etc.)
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   ├── store/        # Zustand stores
│   │   │   ├── services/     # API service wrappers (Axios)
│   │   │   └── types/        # TypeScript interfaces/types
│   ├── backend/              # NestJS API
│   │   ├── src/
│   │   │   ├── modules/      # Feature modules (AuthModule, CustomerModule)
│   │   │   ├── common/       # Decorators, Guards, Interceptors, Filters
│   │   │   ├── database/     # Prisma client and seeders
│   │   │   └── providers/    # External service wrappers (Mail, WhatsApp)
├── libs/                     # Shared logic/types (if applicable)
├── docs/                     # PRD, task, and architectural docs
└── docker/                   # Dockerfiles and compose configs
```

## 5. Naming Convention Rules
*   **File Names:**
    *   Components: `PascalCase.tsx` (e.g., `CustomerDetail.tsx`)
    *   Files/Utils: `kebab-case.ts` (e.g., `date-formatter.ts`)
    *   Modules: `camelCase` (e.g., `customerModule`)
*   **Variables & Functions:** `camelCase` (e.g., `getCustomerById`)
*   **Interfaces/Types:** `PascalCase` with no "I" prefix (e.g., `CustomerProfile`)
*   **DB Tables/Fields:** `snake_case` (e.g., `customer_number`)
*   **API Endpoints:** `kebab-case` (e.g., `/v1/work-orders`)
*   **Constants:** `SCREAMING_SNAKE_CASE` (e.g., `MAX_UPLOAD_SIZE`)

## 6. API Design Standards
*   **Versioning:** Prefix with `/v1`.
*   **Methodology:** RESTful.
    *   `GET` - Retrieve data
    *   `POST` - Create data / Perform action
    *   `PATCH` - Partial update
    *   `DELETE` - Hard/Soft delete
*   **Response Format:**
    ```json
    {
      "success": true,
      "message": "Operation successful",
      "data": { ... },
      "meta": { "total": 100, "page": 1 } // For lists
    }
    ```
*   **Error Format:**
    ```json
    {
      "success": false,
      "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid email format",
        "details": [{ "field": "email", "message": "..." }]
      }
    }
    ```

## 7. Database Rules
*   **Migrations:** Never manually alter the database. Always use `npx prisma migrate dev`.
*   **UUIDs:** Use UUID v4 for all primary keys (`id`).
*   **Timestamps:** Every table must have `created_at` and `updated_at`.
*   **Soft Deletes:** Use `deleted_at` for critical business data (Customers, Opportunities).
*   **Indexes:** Add indexes for fields used in filters (e.g., `customer_number`, `status`, `assigned_sales_id`).

## 8. Authentication & Authorization Rules
*   **RBAC (Role-Based Access Control):** Enforce roles as defined in PRD Section 6.
*   **Middleware:** Every backend controller must use `@UseGuards(JwtAuthGuard, RolesGuard)`.
*   **Token Expiry:** Access Token: 1 hour. Refresh Token: 7 days.
*   **Context:** Use `@CurrentUser()` decorator to access logged-in user info in controllers.

## 9. Security Rules
*   **Data Masking:** Sensitive data (KTP/NPWP) should be masked in UI unless explicitly viewed.
*   **Input Sanitization:** Use `class-validator` and `zod` for all payloads.
*   **CORS:** Restrict to official frontend domains only.
*   **Rate Limiting:** Apply to `/v1/auth` and file upload endpoints.
*   **HTTPS:** Enforced for all environments.

## 10. Frontend Rules
*   **Component Structure:**
    ```tsx
    // Imports
    // Types
    // Styled Components (if any)
    export const ComponentName: React.FC<Props> = ({ prop1 }) => {
      // 1. Hooks (Query, State, Params)
      // 2. Logic / Event Handlers
      // 3. Render Helper Functions
      return ( ... );
    };
    ```
*   **Data Fetching:** Use `useQuery` and `useMutation` from TanStack Query. No `useEffect` for data fetching.
*   **Forms:** Use `react-hook-form` + `zod` for validation.
*   **Map Integration:** Use `Leaflet.js`. Capture GPS coordinates on Survey/BAST submit.

## 11. Backend Rules
*   **Service Logic:** Keep Controllers thin. Move business logic to Services.
*   **DTOs:** Use Data Transfer Objects for every request and response.
*   **Audit Logging:** Intercept every POST/PATCH/DELETE to record `AuditLog`.
*   **Transactions:** Use Prisma `$transaction` for operations affecting multiple tables (e.g., Survey Approval -> WO Creation).

## 12. State Management Rules
*   **Zustand:** Use for: Sidebar state, Auth state, Current active filters.
*   **TanStack Query:** Use for: Everything fetched from the API. Enable caching for 5 minutes by default.
*   **URL Params:** Use for: Pagination, search queries, and selected tab IDs to support deep linking.

## 13. Error Handling Standards
*   **Frontend:** Use `ErrorBoundary` for major sections. Show Toast notifications for API errors.
*   **Backend:** Use `HttpException` from NestJS.
    *   400: Validation/Business logic error.
    *   401: Unauthenticated.
    *   403: Unauthorized.
    *   404: Resource not found.
    *   500: System failure (capture in logs).

## 14. Logging Standards
*   **Level:** `log`, `error`, `warn`, `debug`.
*   **Audit Log Entry:** Must include `timestamp`, `userId`, `action`, `entity`, `oldValue`, `newValue`.
*   **Centralization:** All logs must output to `stdout` in JSON format for Loki aggregation.

## 15. Testing Standards
*   **Unit Tests:** Mandatory for complex business logic (SLA calculations, Fee calculations).
*   **Integration Tests:** Mandatory for core flows (Lead -> Opportunity -> Quote).
*   **E2E Tests:** Use Playwright for Critical Path (Login, Survey Submission, Ticket Creation).
*   **Coverage:** Minimum 70% for backend services.

## 16. Git Workflow Rules
*   **Branching:** `main`, `staging`, `develop`, `feature/xyz`, `bugfix/xyz`.
*   **Commit Messages (Conventional Commits):**
    *   `feat: add customer detail page`
    *   `fix: resolve sla timer calculation`
    *   `docs: update rules.md`
    *   `chore: update dependencies`
*   **Pull Requests:** Minimum 1 approval required. CI checks must pass.

## 17. Code Review Checklist
- [ ] Are business rules from PRD followed?
- [ ] Is the code type-safe?
- [ ] Are environment variables used for secrets?
- [ ] Is there an audit log for this data change?
- [ ] Are there unit tests for the new logic?
- [ ] Is the UI responsive (Desktop & Tablet)?

## 18. Performance Standards
*   **Page Load:** ≤ 3 seconds (Normal network).
*   **API Response:** ≤ 500ms (P95).
*   **Bundle Size:** Implement code splitting in Vite.
*   **Database:** Use pagination for all list endpoints. Default `per_page = 20`.

## 19. Accessibility Rules
*   **Semantic HTML:** Use `<header>`, `<main>`, `<section>`, `<nav>`.
*   **ARIA Labels:** Required for icon-only buttons.
*   **Keyboard Nav:** Ensure all forms can be submitted via Enter.
*   **Contrast:** Follow WCAG AA guidelines.

## 20. Documentation Rules
*   **Code:** Use JSDoc for complex utility functions.
*   **API:** Auto-generate Swagger/OpenAPI docs via NestJS.
*   **Maintenance:** Update `CHANGELOG.md` for every release.

## 21. AI Assistant Coding Rules
When working with AI (like Antigravity or Gemini), ensure:
*   **Context:** Always provide the `PRD.md` and `rules.md` at the start of a session.
*   **Generation:** Ask for "Modern TypeScript, Functional Components, Modular NestJS".
*   **Validation:** Review AI-generated code against the **Naming Convention Rules** and **RBAC Matrix**.
*   **Comments:** Ask AI to omit obvious comments but explain complex business logic within code blocks.

## 22. Deployment Rules
*   **Environment:** Development -> Staging (UAT) -> Production.
*   **Containerization:** Use Docker.
*   **SSL:** Use Let's Encrypt / Cloudflare.
*   **Zero-Downtime:** Deploy using Docker Compose with Nginx reverse proxy.

## 23. Environment Variable Standards
```text
# General
NODE_ENV=production
PORT=3000

# DB
DATABASE_URL=postgresql://user:pass@host:5432/db

# Auth
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=1h

# Storage
STORAGE_ENDPOINT=minio.example.com
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...

# Integrations
SENDGRID_API_KEY=...
WA_API_URL=...
```

## 24. Definition of Done (DoD)
- [ ] Code is linted and formatted.
- [ ] All unit and integration tests pass.
- [ ] PRD requirements for the feature are met.
- [ ] Documentation (Swagger/JSDoc) is updated.
- [ ] Audit logging is implemented for the change.
- [ ] UI verified on Desktop and Tablet resolutions.
- [ ] Peer review completed and approved.

## 25. Anti-Patterns / Forbidden Practices
*   **Hardcoding:** No hardcoded IDs or strings (use Enums/Constants).
*   **Large Components:** No component should exceed 300 lines. Split into sub-components.
*   **Direct DB Access:** No direct access to DB from frontend.
*   **Ignoring Errors:** Never use empty `catch` blocks.
*   **Manual Formatting:** Never commit unformatted code. Use Prettier.

## 26. Scalability Considerations
*   **Stateless Backend:** No local session files. Use Redis for session/cache.
*   **Database Scaling:** Design schema to support partitioning by `customer_id` or `region` in the future.
*   **Queueing:** Offload long-running tasks (PDF gen, Batch Emails) to BullMQ.

## 27. Future Maintenance Guidelines
*   **Updates:** Monthly check for critical dependency updates.
*   **Cleanup:** Quarterly audit of unused code and legacy features.
*   **Monitoring:** Set up Grafana alerts for 5xx errors and SLA breaches.
