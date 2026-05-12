---
description: Authentication, token management & role‑based access control
---

# Auth & RBAC Workflow

## Objective
To ensure secure access to the ISP-CRM system by authenticating users and enforcing granular role-based access control (RBAC) across all modules.

## Actors
*   **User:** Any employee or partner (NOC) with an account.
*   **System:** The Backend API and Auth Service.

## Preconditions
*   User account exists in the `users` table.
*   Roles and permissions are pre-configured in the database.

## Trigger
User attempts to access a protected resource or log in via the web interface.

## Main Flow
1.  **Login Request:** User submits email and password.
2.  **Credential Validation:** System validates email existence and verifies hashed password using `bcrypt`.
3.  **Token Generation:** System generates a JWT Access Token (1-hour expiry) and a Refresh Token (7-day expiry).
4.  **Response:** System returns tokens and user profile (including roles).
5.  **Resource Access:** For subsequent requests, the Client sends the Access Token in the `Authorization` header.
6.  **Token Verification:** `JwtAuthGuard` verifies token validity, signature, and expiry.
7.  **RBAC Check:** `RolesGuard` checks the user's role against the required permissions for the requested endpoint (Permission Matrix).
8.  **Grant Access:** System processes the request if permissions match.

## Alternative Flow: Token Refresh
1.  **Expired Access Token:** Client receives 401 Unauthorized.
2.  **Refresh Request:** Client sends the Refresh Token to `/v1/auth/refresh`.
3.  **Validation:** System verifies the Refresh Token against the database/cache.
4.  **New Tokens:** System generates and returns a new Access Token and Refresh Token.

## Error Handling
*   **Invalid Credentials:** Return 401 with `INVALID_CREDENTIALS` code.
*   **Expired Access Token:** Return 401 with `TOKEN_EXPIRED`.
*   **Insufficient Permissions:** Return 403 with `FORBIDDEN`.
*   **Account Locked:** If failed login attempts exceed threshold, return 401 with `ACCOUNT_LOCKED`.

## Business Rules
*   Passwords must be hashed with `bcrypt` (minimum 10 rounds).
*   One email = One account.
*   Users can have multiple roles (hierarchical or flat).
*   Audit log must record all login/logout events.

## Validation Rules
*   Email: Valid format, required.
*   Password: Minimum 8 characters, required.

## Data Flow
`Client -> API Gateway -> AuthModule -> Database -> AuthModule -> Client`

## API Interaction
*   `POST /v1/auth/login`: `{ email, password }`
*   `POST /v1/auth/refresh`: `{ refresh_token }`
*   `POST /v1/auth/logout`: `Header: Bearer {token}`

## Database Impact
*   Read `users`, `roles`, `permissions`.
*   Insert into `audit_logs` (login event).
*   Update `users.last_login_at`.

## State Transition
`Guest -> Authenticated -> Authorized`

## Logging & Monitoring
*   Log all successful logins with IP and timestamp.
*   Log all failed login attempts (potential brute force).
*   Monitor token refresh frequency per user.

## Security Considerations
*   JWT signing key must be stored in environment variables.
*   Use `HttpOnly` cookies for Refresh Tokens if possible.
*   Rate limit `/v1/auth/login` endpoint.

## Edge Cases
*   **Role Change:** If a user's role is changed while they are logged in, the current Access Token remains valid until expiry.
*   **Token Theft:** Implement blacklisting for stolen/revoked Refresh Tokens.

## Dependencies
*   PostgreSQL (User store).
*   Redis (Token blacklist/session cache).

## Output / Result
User is successfully authenticated and authorized to perform specific actions based on their role.

```mermaid
flowchart TD
    A[User Login] --> B[Validate Credentials]
    B --> C{Valid?}
    C -->|No| D[Return 401 Error]
    C -->|Yes| E[Generate JWT Access & Refresh Tokens]
    E --> F[Return Tokens & Profile]
    F --> G[Client Access Protected API]
    G --> H[Verify Token Signature]
    H --> I{Valid?}
    I -->|No| J[Return 401 Unauthorized]
    I -->|Yes| K[Check RBAC Permission]
    K --> L{Permitted?}
    L -->|No| M[Return 403 Forbidden]
    L -->|Yes| N[Process Request]
```
