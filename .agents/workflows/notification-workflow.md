---
description: Real‑time & scheduled notifications across channels
---

# Notification Workflow

## Objective
Provide real‑time and scheduled notifications to users (customers, sales agents, technicians, administrators) about critical events such as lead status changes, work‑order updates, ticket assignments, SLA breaches, and system alerts.

## Actors
- Customer (via mobile app / email)
- Sales Agent
- Technician
- System Administrator
- Notification Service (internal microservice)
- External Channels (SMTP server, SMS gateway, Push service)

## Preconditions
- User accounts provisioned with valid contact information.
- Notification Service deployed and registered in service registry.
- Event bus (e.g., RabbitMQ / Kafka) configured and operational.
- Templates for each notification type stored in the `templates/` directory.

## Trigger
- Any domain event published to the event bus with topic `notification.*` (e.g., `notification.lead_status_changed`).

## Main Flow
1. **Domain Event Emission** – Business service emits a domain event with payload `{ type, entityId, recipientIds, data }`.
2. **Event Bus Delivery** – Event is routed to the `notification` exchange.
3. **Notification Service Consumer** – Listens for events, validates payload, and looks up recipient contact methods.
4. **Template Rendering** – Select appropriate template, interpolate placeholders with `data`.
5. **Channel Determination** – For each recipient, decide channel(s):
   - Email (if email present)
   - SMS (if phone number present and `sms_allowed` flag)
   - Push (if device token exists)
6. **Message Dispatch** – Call external providers:
   - SMTP via `nodemailer`
   - SMS via Twilio API
   - Push via Firebase Cloud Messaging
7. **Persist Notification Record** – Insert into `notifications` table with status `sent` / `failed`.
8. **Acknowledgement** – Return success to event bus; if any failure, publish `notification.failed` event.

## Alternative Flow
- **Channel Unavailable** – If a channel API returns an error, mark that channel as `failed` and continue with other channels.
- **User Opt‑out** – If recipient preferences indicate opt‑out for a channel, skip that channel.
- **Batch Sending** – For bulk events (e.g., daily summary), aggregate messages and send in a single batch job.

## Error Handling
- **Invalid Payload** – Discard event, publish `notification.error` with details, log error.
- **External Provider Failure** – Retry up to 3 times with exponential back‑off; on final failure, set status `failed` and alert admin via Slack webhook.
- **Rate Limit Exceeded** – Queue messages and resume after back‑off period.

## Business Rules
- **Must comply with GDPR** – Store only necessary personal data, encrypt email/phone at rest.
- **Delivery SLA** – Critical alerts (e.g., outage) must be delivered within 30 seconds.
- **Retry Policy** – Max 3 retries, 5 minutes back‑off.
- **Audit Log** – Every send attempt recorded in `audit_logs` with `action: NOTIFICATION_SENT`.

## Validation Rules
- Email: valid format, not null if email channel selected.
- Phone: E.164 format if SMS channel selected.
- Device Token: non‑empty string for push.

## Data Flow
```
Domain Service -> Event Bus -> Notification Service -> External Providers -> Users
```

## API Interaction
- `POST /v1/notifications/template/{type}` – Retrieve template (internal).
- External Provider Calls:
  - SMTP: `nodemailer.sendMail`
  - SMS: `POST https://api.twilio.com/...`
  - Push: `POST https://fcm.googleapis.com/fcm/send`
- All calls authenticated via API keys stored in env vars.

## Database Impact
- **Insert** into `notifications` (id, type, recipient_id, channel, status, payload, created_at).
- **Update** `users.notification_preferences` when preferences change (handled elsewhere).

## State Transition
```
Pending -> Sent -> Delivered / Failed
```

## Logging & Monitoring
- Log at `info` level: `NotificationSent` with recipient ID and channel.
- Log at `error` level: `NotificationFailed` with error details.
- Metrics (Prometheus):
  - `notifications_total{type,channel}`
  - `notification_success_rate`
  - `notification_failure_rate`

## Security Considerations
- Store API keys in Vault / env variables; never hard‑code.
- Encrypt `notifications.payload` at rest.
- Rate‑limit inbound webhook endpoints.
- Validate all incoming event payloads against JSON schema.

## Edge Cases
- **User Deletes Account** after event queued – discard message, mark as `cancelled`.
- **Timezone Differences** – Schedule send times in UTC, convert per user preference.
- **High Volume Spike** – Auto‑scale Notification Service containers.

## Dependencies
- RabbitMQ / Kafka broker
- Redis cache for token blacklist (for push auth)
- External services: SMTP server, Twilio, Firebase Cloud Messaging
- `templates/` directory in repository

## Output / Result
- End‑users receive timely notifications via their preferred channels.
- System maintains an audit trail of all notification attempts.

```mermaid
flowchart TD
    A[Domain Event] --> B[Event Bus]
    B --> C[Notification Service]
    C --> D[Template Engine]
    D --> E[Channel Dispatcher]
    E --> F[External Provider]
    F --> G[User]
    C --> H[DB Insert Notification Record]
    H --> I[Monitoring & Alerts]
```
