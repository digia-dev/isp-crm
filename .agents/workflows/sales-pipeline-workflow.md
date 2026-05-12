---
description: Lead → Opportunity → Quotation → Sale conversion
---

# Sales Pipeline Workflow

## Objective
To manage the journey of a potential customer from the initial inquiry (Lead) through qualification, technical assessment, and formal quotation, until the sales is confirmed.

## Actors
*   **Marketing:** Captures Leads.
*   **Sales:** Manages Opportunities and Quotations.
*   **Presales:** Performs technical feasibility and prepares technical proposals.
*   **Manager Sales:** Approves quotations.
*   **Customer:** Receives and accepts/rejects quotations.

## Preconditions
*   User is authenticated and has the appropriate role (Sales/Marketing/Presales).
*   Master data for `ServicePackages` is available.

## Trigger
A new inquiry is received via the website, email, or manual entry by Marketing/Sales.

## Main Flow
1.  **Lead Creation:** Marketing/Sales creates a new `Customer` record (Status: `PROSPECT`) and a linked `Opportunity` (Stage: `NEW`).
2.  **Qualification:** Sales contacts the prospect and updates the Opportunity to `QUALIFYING`.
3.  **Presales Assessment:** If qualified, Sales moves the Opportunity to `PRESALES`. Presales performs a feasibility check.
4.  **Draft Quotation:** Sales/Presales creates a `Quotation` draft linked to the Opportunity.
5.  **Approval Request:** Sales submits the Quotation for approval. Status becomes `PENDING_APPROVAL`.
6.  **Review:** Manager Sales reviews the Quotation and Approves it.
7.  **Send Quotation:** Sales sends the approved Quotation to the Customer (Stage: `QUOTED`).
8.  **Confirmation:** Customer accepts the quotation. Sales updates Quotation to `ACCEPTED` and Opportunity to `CONFIRMED`.
9.  **Contract:** Sales uploads the signed Subscription Form (Stage: `SUBSCRIBED`).

## Alternative Flow: Rejected Quotation
1.  Customer rejects the quotation.
2.  Sales updates Quotation status to `REJECTED`.
3.  Sales can either:
    *   Create a new Revision of the Quotation (back to Step 4).
    *   Mark the Opportunity as `LOST` and provide a reason.

## Error Handling
*   **Missing Feasibility:** System prevents moving to `QUOTED` if feasibility check is not completed.
*   **Unauthorized Approval:** Only Manager Sales can approve quotations above a certain discount threshold.
*   **Expired Quotation:** System marks quotations as `EXPIRED` after the `valid_until` date.

## Business Rules
*   Every Opportunity must have a Sales PIC.
*   Quotations require Manager Approval if the discount exceeds 20%.
*   Opportunity cannot move to `CONFIRMED` without an `ACCEPTED` quotation.

## Validation Rules
*   Opportunity `estimated_value` is required before moving to `QUOTED`.
*   `loss_reason` is mandatory if Opportunity is marked `LOST`.

## Data Flow
`Marketing/Sales Input -> Opportunities Table -> Presales Input -> Quotations Table -> Manager Approval -> Customer Delivery`

## API Interaction
*   `POST /v1/opportunities`: Create new lead.
*   `PATCH /v1/opportunities/:id`: Update stage.
*   `POST /v1/quotations`: Create draft.
*   `POST /v1/quotations/:id/submit`: Trigger approval workflow.
*   `POST /v1/quotations/:id/approve`: Approve quotation.

## Database Impact
*   Insert/Update `Customer`.
*   Insert/Update `Opportunity`.
*   Insert/Update `Quotation`.
*   Insert into `AuditLog`.

## State Transition
`Opportunity: NEW -> QUALIFYING -> PRESALES -> QUOTED -> CONFIRMED -> SUBSCRIBED`

## Logging & Monitoring
*   Monitor conversion rates per stage.
*   Log all status changes and approvals.
*   Track time spent in each stage (SLA for Sales).

## Security Considerations
*   Sales can only view/edit their own assigned Opportunities (unless Manager).
*   Presales has read-only access to Customer financial data but write access to technical notes.

## Edge Cases
*   **Merge Duplicate Leads:** If the same customer enters the pipeline twice, Admin must merge records.
*   **Reactivating Lost Leads:** A `LOST` opportunity can be cloned or reopened if the customer returns.

## Dependencies
*   Notification Service (to alert Sales/Presales/Manager).
*   Document Management (to store PDFs).

## Output / Result
A confirmed sale with a signed contract, ready for the Survey and Installation phase.

```mermaid
flowchart TD
    A[New Lead] --> B[Qualification]
    B --> C{Qualified?}
    C -->|No| D[Mark LOST]
    C -->|Yes| E[Presales Feasibility]
    E --> F[Create Quotation Draft]
    F --> G[Submit for Approval]
    G --> H{Approved?}
    H -->|No| I[Revise/Reject]
    H -->|Yes| J[Send to Customer]
    J --> K{Accepted?}
    K -->|No| D
    K -->|Yes| L[Sales Confirmation]
    L --> M[Signed Contract]
    M --> N[Ready for Survey]
```
