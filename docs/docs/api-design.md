# API reference

This page summarizes the implemented HTTP API. Routes are defined by controllers in `backend/BankFlow.API/Controllers`; protected routes require a JWT bearer token and the role noted below. JSON uses camelCase. Enum values are numeric in API JSON.

## Authentication

| Method | Route | Access | Contract |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Body: `{ "fullName": "string", "email": "string", "password": "string" }`. Creates a Customer and returns `{ "message": "Registration successful", "token": "…" }`. Duplicate email returns 409. |
| POST | `/api/auth/login` | Public | Body: `{ "email": "string", "password": "string" }`. Returns `{ "message": "Login successful", "token": "…" }`; invalid credentials return 401. |

There is no `/api/auth/me` endpoint.

## Products

| Method | Route | Access | Response |
|---|---|---|---|
| GET | `/api/products` | Public | Array of `{ id, name, productType, description }`. |
| GET | `/api/products/{id}` | Public | One product in the same shape; 404 if not found. |

## Applications

| Method | Route | Access | Contract |
|---|---|---|---|
| POST | `/api/applications` | Customer | Body `{ "productId": "GUID" }`; creates an application and returns 201. |
| GET | `/api/applications/my` | Customer | The authenticated customer's applications, newest first. |
| GET | `/api/applications/{id}` | Customer | Application detail for its owner; another owner's or missing application returns 404. |
| GET | `/api/applications/{id}/history` | Customer | Status history for an application owned by the caller. |
| GET | `/api/admin/applications` | Admin | All application review records, newest first. |
| PATCH | `/api/admin/applications/{id}/review` | Admin | Body `{ "newStatus": number, "reason": "string" }`. |

Application list/detail response shape:

```json
{
  "id": "GUID",
  "applicationNumber": "string",
  "productName": "string",
  "status": 1,
  "submittedAt": "UTC date-time",
  "decisionReason": "string or null"
}
```

Application status values: Draft `0`, Submitted `1`, UnderReview `2`, DocumentsRequired `3`, Approved `4`, Rejected `5`. Admin review accepts only current Submitted or UnderReview applications, and only DocumentsRequired, Approved, or Rejected as the new status. A reason of 5–500 characters is required. Review records status history and creates a customer notification. The response does not include customer identity.

History entries contain `previousStatus`, `newStatus`, `reason`, and `changedAt`.

## KYC documents

| Method | Route | Access | Contract |
|---|---|---|---|
| POST | `/api/applications/{applicationId}/documents` | Customer | Multipart form with `File` and numeric `DocumentType`; uploads to an application owned by the customer. |
| GET | `/api/admin/documents` | Admin | All KYC document metadata, newest upload first. |
| PATCH | `/api/admin/documents/{id}/review` | Admin | Body `{ "status": number, "reason": "string" }`. |

Uploads are limited to 5 MiB and accepted extensions are PDF, JPG, JPEG, and PNG, with matching allowed MIME types. Document type values are Aadhaar `0`, PAN `1`, AddressProof `2`, IncomeProof `3`, Other `4`. Status values are Pending `0`, Verified `1`, Rejected `2`.

Document response shape:

```json
{
  "id": "GUID",
  "applicationId": "GUID",
  "fileName": "string",
  "documentType": 0,
  "status": 0,
  "fileSize": 0,
  "uploadedAt": "UTC date-time",
  "reviewReason": "string or null"
}
```

Admin can review Pending documents only, setting Verified or Rejected, and must provide a 5–500 character reason. The API returns metadata only. There is no customer document-list route and no file preview/download route.

## Support tickets

| Method | Route | Access | Contract |
|---|---|---|---|
| POST | `/api/tickets` | Customer | Body `{ "subject": "string", "description": "string" }`; subject length 5–200, description length 10–2000. |
| GET | `/api/tickets/my` | Customer | Caller-owned tickets, newest first. |
| GET | `/api/agent/tickets` | Agent | All tickets, newest first. |
| PATCH | `/api/agent/tickets/{id}` | Agent | Body `{ "status": number, "priority": number }`. |

Ticket response:

```json
{
  "id": "GUID",
  "ticketNumber": "string",
  "subject": "string",
  "description": "string",
  "status": 0,
  "priority": 1,
  "createdAt": "UTC date-time",
  "assignedAgentId": "GUID or null"
}
```

Statuses are Open `0`, InProgress `1`, Resolved `2`, Closed `3`; priorities are Low `0`, Medium `1`, High `2`, Urgent `3`. Newly created tickets are Open, Medium, and unassigned. An agent's first successful update of an unassigned ticket assigns it to that agent. Agents cannot update a ticket assigned to someone else.

## AI ticket analysis

| Method | Route | Access | Contract |
|---|---|---|---|
| POST | `/api/agent/ai/tickets/{ticketId}/analyze` | Agent assigned to the ticket | No request body. |

Response:

```json
{
  "message": "Ticket analyzed successfully.",
  "analysis": {
    "summary": "string",
    "sentiment": "string",
    "suggestedResponse": "string",
    "nextBestAction": "string"
  }
}
```

Analysis is returned, not persisted. Suggested responses are not sent automatically and do not change ticket state or priority. The Gemini integration must be configured for this endpoint to succeed.

## Notifications

| Method | Route | Access | Contract |
|---|---|---|---|
| GET | `/api/notifications/my` | Customer | Caller-owned notifications: `{ id, title, message, isRead, createdAt }`. |
| PATCH | `/api/notifications/{id}/read` | Customer | Marks the caller's notification read; returns 404 when not found/owned. |

## Authentication and errors

Send protected requests with `Authorization: Bearer <JWT>`. Role requirements are enforced by the API, in addition to ownership/assignment checks in applicable operations. Common responses include 400 for invalid input or unsupported transitions, 401 for missing/invalid authentication, 403 for insufficient role, and 404 for missing or inaccessible records. AI provider failures can surface as 502. Exact response bodies can vary by controller and ASP.NET Core validation handling; inspect the action result for endpoint-specific details.
