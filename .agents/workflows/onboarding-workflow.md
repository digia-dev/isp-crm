---
description: End‑to‑end customer onboarding (survey → work order → BAST → activation)
---

# Customer Onboarding Workflow

## Objective
Enable a seamless end‑to‑end process that converts a qualified lead into an active ISP service, covering Survey, Work Order creation, BAST signing, and Service Activation.

## Actors
- **Marketing / Sales** – initiates lead and creates Opportunity.
- **Presales Engineer** – conducts feasibility and technical assessment.
- **Field Surveyor** – performs site survey and captures GPS data.
- **Installation Team** – executes work order, installs equipment.
- **Project Manager** – oversees BAST (Berita Acara Serah Terima) approval.
- **Customer** – receives service and signs contracts.
- **System** – CRM backend, Notification service, Document storage (MinIO).

## Preconditions
- Lead is qualified and Opportunity status is `CONFIRMED`.
- Service package catalog is up‑to‑date.
- Required inventory (ONT, cables) is reserved.

## Trigger
Sales marks Opportunity as **Ready for Survey** (API call `/v1/opportunities/:id/ready-survey`).

## Main Flow
1. **Create Survey Task** – System generates a `Survey` record linked to the Opportunity and notifies the assigned Surveyor.
2. **Survey Execution** – Surveyor logs into mobile app, captures GPS coordinates, photos, and fills a structured form.
3. **Survey Validation** – Backend validates required fields; if any are missing, Survey status stays `IN_PROGRESS` and alerts Surveyor.
4. **Survey Completion** – Upon submission, status becomes `COMPLETED`. System runs feasibility rules (line‑of‑sight, distance).
5. **Generate Work Order** – If feasible, system auto‑creates a `WorkOrder` with status `PENDING` and allocates resources.
6. **Work Order Acceptance** – Installation manager accepts the order; status → `ACCEPTED`.
7. **Installation Execution** – Technicians perform installation, update real‑time progress via mobile app.
8. **BAST Generation** – After successful install, system generates a BAST PDF (template populated with data, stored in MinIO). Customer signs electronically.
9. **Service Activation** – Backend marks the Customer account as `ACTIVE`, provisions VLAN/PPPoE on network gear via async job.
10. **Completion Notification** – Customer receives email/SMS with service credentials and welcome packet.

## Alternative Flow: Survey Rejection
- Surveyor marks survey as `REJECTED` with reason.
- System notifies Sales; Opportunity may be set to `LOST` or rescheduled.

## Error Handling
- **Missing GPS/Photos:** Return 400 with `SURVEY_INCOMPLETE`.
- **Inventory Shortage:** Abort Work Order creation, notify Installation manager.
- **Document Generation Failure:** Log error, retry up to 3 times, alert admin.

## Business Rules
- Survey must be completed within **5 business days** after trigger.
- Work Order cannot be created if `customer.credit_status != 'CLEAR'`.
- BAST must be signed within **2 days** of installation.
- All actions are auditable (insert into `audit_logs`).

## Validation Rules
- GPS coordinates must be valid lat/long range.
- Photos: at least 2, each <5 MB, JPEG/PNG.
- Installation date cannot be earlier than survey date.

## Data Flow
`Sales → Opportunity → Survey Service → WorkOrder Service → Document Service → Activation Service → Notification Service`

## API Interaction
- `POST /v1/opportunities/:id/ready-survey`
- `POST /v1/surveys` (mobile app)
- `PATCH /v1/surveys/:id`
- `POST /v1/work-orders` (auto‑generated)
- `POST /v1/bast/:workOrderId/generate`
- `POST /v1/activation/:customerId`

## Database Impact
- Insert `survey` record.
- Insert/Update `work_order`.
- Insert `bast` metadata.
- Update `customer.status` to `ACTIVE`.
- Insert audit entries for each state change.

## State Transition
```
Opportunity: CONFIRMED -> SURVEY_PENDING -> SURVEY_COMPLETED -> WORKORDER_PENDING -> WORKORDER_ACCEPTED -> INSTALLATION_IN_PROGRESS -> BAST_PENDING -> ACTIVE
```

## Logging & Monitoring
- Log start/end timestamps for each stage.
- Monitor SLA: Survey ≤5 days, Installation ≤3 days, BAST ≤2 days.
- Alert on overdue stages via Slack channel `#crm-alerts`.

## Security Considerations
- Only users with role `SURVEYOR` can access Survey endpoints.
- Installation updates require `INSTALLER` role and MFA.
- BAST PDFs stored encrypted at rest (SSE‑S3).
- All API calls require valid JWT.

## Edge Cases
- **Customer Relocation:** If address changes during Survey, create a new Survey linked to same Opportunity.
- **Partial Installation:** If some equipment fails, Work Order status → `PARTIAL_SUCCESS`; system creates follow‑up task.
- **Network Outage:** Activation job retries with exponential back‑off.

## Dependencies
- **Notification Service** (SMTP, SMS gateway).
- **Document Service** (MinIO).
- **Inventory Service** (internal microservice for stock check).
- **Network Provisioning API** (external vendor).

## Output / Result
Customer account is `ACTIVE`, service credentials are delivered, and a signed BAST document is stored and linked to the Work Order.

```mermaid
flowchart TD
    A[Opportunity CONFIRMED] --> B[Trigger Survey]
    B --> C[Survey In Progress]
    C -->|Completed| D[Work Order Created]
    D --> E[Installation]
    E --> F[Generate BAST]
    F --> G[Customer Signs]
    G --> H[Service Activation]
    H --> I[Notification Sent]
```
