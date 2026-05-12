---
description: Creation, assignment, execution & closure of work orders
---

# Workorder Workflow

## Objective
Create, assign, execute, and close work orders for ISP service installations and maintenance.

## Actors
- **Customer** (initiates service request via portal)
- **Sales Agent** (converts request to Work Order)
- **Field Technician** (executes the work order)
- **Dispatcher** (assigns technician)
- **System Scheduler** (auto‑assign based on rules)
- **Admin** (oversees, audits)

## Preconditions
- Customer profile exists with verified contact info.
- Service package selected and approved.
- Inventory (materials, equipment) available.

## Trigger
- Customer accepts proposal → `POST /v1/workorders`.

## Main Flow
1. **Create Work Order**
   - API receives request with `customerId`, `serviceType`, `address`, `deadline`.
   - Validate business rules (capacity, region, SLA).
   - Persist in `work_orders` with status `PENDING`.
   - Emit `WorkOrderCreated` event.
2. **Assign Technician** (automatic or manual)
   - Scheduler evaluates technician availability, skill set, and location.
   - Updates `assigned_technician_id` and status `ASSIGNED`.
   - Sends notification to technician (push/email).
3. **Technician Accepts**
   - Technician calls `POST /v1/workorders/{id}/accept`.
   - Status -> `IN_PROGRESS`.
   - Record `started_at` timestamp.
4. **Execute Work**
   - Technician updates progress via `PATCH /v1/workorders/{id}` with `progress` and optional media.
   - System validates progress steps (e.g., survey completed before installation).
5. **Completion & Verification**
   - Technician marks as `COMPLETED` and uploads BAST (document).
   - System triggers verification workflow (admin approval).
6. **Close Work Order**
   - After approval, status -> `CLOSED`.
   - Trigger billing generation and service activation.

## Alternative Flow
- **Manual Assignment**: Dispatcher selects technician via UI.
- **Reschedule**: Customer requests new deadline → status `RESCHEDULED`.
- **Escalation**: Technician reports issue → status `ESCALATED` and creates Ticket.

## Error Handling
- **Invalid Data**: 400 Bad Request with `VALIDATION_ERROR`.
- **Insufficient Inventory**: 409 Conflict `INSUFFICIENT_STOCK`.
- **Technician Unavailable**: 422 Unprocessable `NO_AVAILABLE_TECH`.
- **DB Failure**: 500 Internal Server Error, retry with exponential backoff.

## Business Rules
- SLA: Work Order must be completed within `deadline` (max 7 days).
- Only technicians with matching `skill_codes` can be assigned.
- Every status change must be logged in `audit_logs`.
- Duplicate work order for same customer and service within 30 days is prohibited.

## Validation Rules
- `customerId` must exist.
- `serviceType` must be one of predefined enum.
- `deadline` must be a future ISO8601 date.
- `address` validated against postal code regex.

## Data Flow
`Client -> API Gateway -> WorkOrderService -> PostgreSQL (work_orders, audit_logs) -> Event Bus -> Notification Service -> Client`

## API Interaction
- **POST /v1/workorders** – Create (auth: JWT, role: `SALES_AGENT`).
- **POST /v1/workorders/{id}/assign** – Assign (role: `DISPATCHER`).
- **POST /v1/workorders/{id}/accept** – Technician accept (role: `TECHNICIAN`).
- **PATCH /v1/workorders/{id}` – Update progress (role: `TECHNICIAN`).
- **POST /v1/workorders/{id}/complete** – Mark completed (role: `TECHNICIAN`).
- **POST /v1/workorders/{id}/approve** – Admin approval (role: `ADMIN`).

All endpoints return standard response envelope.

## Database Impact
- **INSERT** `work_orders` (new order).
- **UPDATE** `work_orders` (status, technician, progress, timestamps).
- **INSERT** `audit_logs` for each status change.
- **INSERT/UPDATE** `inventory_reservations` when materials allocated.

## State Transition
```
PENDING -> ASSIGNED -> IN_PROGRESS -> COMPLETED -> APPROVED -> CLOSED
```

## Logging & Monitoring
- Log each state transition with userId, IP, and timestamp.
- Metrics: work orders created/day, average SLA fulfillment, technician utilization.
- Alert if SLA breach > 5% of orders.

## Security Considerations
- JWT required, RBAC enforced per role.
- Input sanitized; use parameterized queries via Prisma.
- Rate limit `POST /v1/workorders` to prevent spam.
- Encrypt BAST PDFs at rest (S3 bucket policy).

## Edge Cases
- **Role Change Mid‑Process**: If technician role changed, existing token remains valid until expiry.
- **System Crash**: On restart, reconcile `IN_PROGRESS` orders older than 24h and flag for review.
- **Duplicate Submission**: Idempotency key on create endpoint.

## Dependencies
- **PostgreSQL** for persistence.
- **Redis** for token blacklist & caching technician availability.
- **MinIO/S3** for BAST document storage.
- **RabbitMQ/Kafka** for event bus (WorkOrderCreated, WorkOrderAssigned).

## Output / Result
Work Order is successfully created, assigned, executed, verified, and closed, triggering downstream billing and service activation.

```mermaid
flowchart TD
    A[Customer Request] --> B[Create WorkOrder]
    B --> C{Assign Technician?}
    C -->|Auto| D[Scheduler Assign]
    C -->|Manual| E[Dispatcher Assign]
    D --> F[Technician Accept]
    E --> F
    F --> G[In Progress]
    G --> H[Complete Work]
    H --> I[Admin Approval]
    I --> J[Close Order]
    J --> K[Generate Invoice & Activate Service]
```
