# BankFlow Digital Banking & Customer Support Platform

BankFlow is a portfolio-scale digital banking and customer support application. Customers can browse banking products, submit and track applications, upload KYC documents, and create support tickets. Agents manage tickets and can request Gemini AI analysis. Administrators review applications and document metadata.

The project is a layered .NET modular monolith with a React/TypeScript frontend and PostgreSQL persistence. It demonstrates application workflows; it is not connected to a real bank or payment network.

## 1. Project title and introduction

BankFlow is a portfolio-scale digital banking and customer support application. It demonstrates role-based customer, agent, and admin workflows using a React frontend, a layered ASP.NET Core API, and PostgreSQL.

## 2. Problem statement

Banking application and customer support workflows often span separate systems and provide limited visibility to customers and support staff. BankFlow brings product applications, application status history, KYC upload, and ticket handling into one role-based web application.

## 3. Key features

- Customer registration and login with JWT authentication.
- Public banking product listing.
- Customer-owned product applications with status tracking and history.
- KYC document upload to an application.
- Customer support ticket creation and status tracking.
- Agent ticket queue, assignment through the first ticket update, and status/priority updates.
- Gemini AI ticket analysis with a summary, sentiment, suggested response, and next best action.
- Admin application review and KYC document metadata review.
- Backend notification records and customer notification endpoints.

## 4. User roles and capabilities

| Role | Capabilities |
|---|---|
| Customer | Register and log in; browse products; submit and track their own applications and history; upload documents to their own applications; create and list their own support tickets. |
| Agent | View the agent ticket queue; take ownership of an unassigned ticket by making its first update; update status and priority on tickets assigned to them; request AI analysis for tickets assigned to them. |
| Admin | View and review applications; view and review KYC document metadata. The current Admin API does not include customer identity fields or document file contents. |

Public registration creates a Customer account. The registration API does not provide a role-selection field.

## 5. Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | ASP.NET Core Web API, C# on .NET 11 |
| Application and persistence | Entity Framework Core 11, Npgsql |
| Database | PostgreSQL |
| Authentication | JWT bearer authentication; ASP.NET Core Identity password hashing |
| AI | Google Gemini API called by the backend with `HttpClient` |
| API documentation | Swagger/OpenAPI in the Development environment |

The frontend package versions and scripts are defined in [frontend/package.json](./frontend/package.json). Backend project targets and package references are in the four project files under `backend/`.

## 6. System architecture

The browser communicates with the Web API. The API project wires the Application and Infrastructure layers through dependency injection. Application contracts depend on Domain types; Infrastructure implements application services and uses EF Core/Npgsql for PostgreSQL and `HttpClient` for Gemini.

```mermaid
flowchart LR
    Browser["Browser<br/>React, TypeScript, Vite"]
    API["ASP.NET Core Web API<br/>Controllers and JWT"]
    AppLayer["BankFlow.Application<br/>Contracts and DTOs"]
    Domain["BankFlow.Domain<br/>Entities and enums"]
    Infra["BankFlow.Infrastructure<br/>Services and EF Core"]
    PostgreSQL[("PostgreSQL")]
    Gemini["Google Gemini API"]

    Browser -->|"HTTP API requests"| API
    API -->|"uses contracts"| AppLayer
    API -->|"dependency injection"| Infra
    Infra -->|"implements services"| AppLayer
    AppLayer --> Domain
    Infra --> Domain
    Infra -->|"EF Core and Npgsql"| PostgreSQL
    Infra -->|"HttpClient analysis request"| Gemini
```

See [docs/architecture.md](./docs/architecture.md) for the layer responsibilities, detailed project references, and database relationship diagram.

## 7. Project folder structure

```text
BankFlow/
├── backend/
│   ├── BankFlow.slnx
│   ├── BankFlow.API/             # HTTP controllers, startup, API configuration
│   ├── BankFlow.Application/     # Service contracts and request/response DTOs
│   ├── BankFlow.Domain/          # Entities, roles, and status/type enums
│   └── BankFlow.Infrastructure/  # Services, EF Core context, migrations
├── frontend/
│   ├── src/
│   │   ├── components/           # Dashboard, review, and shared UI components
│   │   ├── context/              # Authentication and customer dashboard contexts
│   │   ├── pages/                # Customer, Agent, Admin, and auth pages
│   │   ├── routing/              # Role-protected routes
│   │   └── services/             # Auth, token parsing, and API services
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── architecture.md
│   ├── workflows.md
│   └── docs/
│       ├── api-design.md
│       └── decisions/ADR-001-architecture.md
└── README.md
```

## 8. Database design and main entities

`BankFlowDbContext` uses EF Core and maps the following main entities:

- **User** — name, email, password hash, role, active state, and creation time.
- **Product** — product name, type, description, active state, and creation time. The current model seeds a Savings Account and Personal Loan.
- **BankingApplication** — customer and product references, application number, status, timestamps, optional decision reason, and optional reviewer ID.
- **ApplicationHistory** — application status changes, reason, actor ID, and change time.
- **KycDocument** — application reference, uploader ID, file metadata, document type/status, review reason, and server-side file metadata.
- **SupportTicket** — customer reference, optional assigned-agent reference, ticket number, subject, description, status, priority, and timestamps.
- **Notification** — user reference, title, message, read state, and creation time.

The EF model configures relationships from users to applications, products to applications, applications to history and KYC documents, users to notifications, and users to support tickets (customer and assigned-agent relationships). Application history `ChangedBy`, KYC `UploadedBy`, and application `ReviewedBy` are stored as IDs but are not configured as foreign-key relationships in the current model.

Application, document, and ticket state values are serialized as numbers in API JSON. Several enum properties are converted to strings for database storage. KYC file bytes are stored on the API server's local filesystem; the database stores metadata and a server-side file path.

## 9. API overview

All routes below are implemented by the controllers in `backend/BankFlow.API/Controllers`. JSON response property names are camelCase. Application status values are Draft `0`, Submitted `1`, UnderReview `2`, DocumentsRequired `3`, Approved `4`, Rejected `5`. Document types are Aadhaar `0`, PAN `1`, AddressProof `2`, IncomeProof `3`, Other `4`; document statuses are Pending `0`, Verified `1`, Rejected `2`. Ticket statuses are Open `0`, InProgress `1`, Resolved `2`, Closed `3`; priorities are Low `0`, Medium `1`, High `2`, Urgent `3`.

### Authentication

| Method and route | Access | Request and result |
|---|---|---|
| `POST /api/auth/register` | Public | `{ "fullName": "…", "email": "…", "password": "…" }` → `200 { "message": "Registration successful", "token": "<JWT>" }`. Duplicate email returns `409` with a message. The created role is Customer. |
| `POST /api/auth/login` | Public | `{ "email": "…", "password": "…" }` → `200 { "message": "Login successful", "token": "<JWT>" }`; invalid credentials return `401`. |

The API does not currently implement an `/api/auth/me` route.

### Products

| Method and route | Access | Result |
|---|---|---|
| `GET /api/products` | Public | Array of `{ id, name, productType, description }`. |
| `GET /api/products/{id}` | Public | One product with those fields; `404 { "message": "Product not found." }` if absent. |

### Applications

| Method and route | Access | Request and result |
|---|---|---|
| `POST /api/applications` | Customer JWT | `{ "productId": "GUID" }` → `201` and an application response. |
| `GET /api/applications/my` | Customer JWT | Array of the caller's applications, newest first. |
| `GET /api/applications/{id}` | Customer JWT | Application response only if owned by the caller; otherwise `404`. |
| `GET /api/applications/{id}/history` | Customer JWT | Chronological array of `{ previousStatus, newStatus, reason, changedAt }`; another customer's or missing application returns `404`. |
| `GET /api/admin/applications` | Admin JWT | Array of all applications, newest first. |
| `PATCH /api/admin/applications/{id}/review` | Admin JWT | `{ "newStatus": 3, "reason": "…" }` → updated application response. Review reason is required and 5–500 characters. |

The application response is `{ id, applicationNumber, productName, status, submittedAt, decisionReason }`. Admin review is permitted only from Submitted or UnderReview to DocumentsRequired, Approved, or Rejected. Successful reviews record history and create a notification.

### KYC documents

| Method and route | Access | Request and result |
|---|---|---|
| `POST /api/applications/{applicationId}/documents` | Customer JWT | `multipart/form-data`: `File` and numeric `DocumentType`; maximum file size 5 MiB; allowed extensions `.pdf`, `.jpg`, `.jpeg`, `.png` and corresponding PDF/JPEG/PNG MIME types. Returns a document response with initial Pending status. |
| `GET /api/admin/documents` | Admin JWT | Array of document metadata, newest upload first. |
| `PATCH /api/admin/documents/{id}/review` | Admin JWT | `{ "status": 1, "reason": "…" }` → updated document response. Reason is required and 5–500 characters; only Pending documents can be reviewed as Verified or Rejected. |

The document response is `{ id, applicationId, fileName, documentType, status, fileSize, uploadedAt, reviewReason }`. There is no customer document-history endpoint and no file preview/download endpoint.

### Support tickets and Agent management

| Method and route | Access | Request and result |
|---|---|---|
| `POST /api/tickets` | Customer JWT | `{ "subject": "…", "description": "…" }` → `200` with a ticket response. Subject length is 5–200; description length is 10–2000. |
| `GET /api/tickets/my` | Customer JWT | Array of the caller's tickets, newest first. |
| `GET /api/agent/tickets` | Agent JWT | Array of all tickets, newest first. |
| `PATCH /api/agent/tickets/{id}` | Agent JWT | `{ "status": 1, "priority": 2 }` → updated ticket response. The first successful update of an unassigned ticket assigns it to that agent. An agent cannot update a ticket assigned to another agent. |

The ticket response is `{ id, ticketNumber, subject, description, status, priority, createdAt, assignedAgentId }`. New tickets start Open, Medium, and unassigned.

### AI ticket analysis

| Method and route | Access | Request and result |
|---|---|---|
| `POST /api/agent/ai/tickets/{ticketId}/analyze` | Agent JWT; ticket must be assigned to caller | No request body. Returns `{ "message": "Ticket analyzed successfully.", "analysis": { "summary": "…", "sentiment": "…", "suggestedResponse": "…", "nextBestAction": "…" } }`. |

### Notifications

| Method and route | Access | Result |
|---|---|---|
| `GET /api/notifications/my` | Customer JWT | Array of `{ id, title, message, isRead, createdAt }`. |
| `PATCH /api/notifications/{id}/read` | Customer JWT | Marks the caller's notification read; returns a message or `404`. |

The customer dashboard's notification count is currently explicitly marked as mock data; it is not fetched from these endpoints.

## 10. AI integration

`GeminiAssistantService` sends the ticket subject and description to the configured Google Gemini model through the backend. The prompt treats customer ticket text as untrusted input and requests a summary, sentiment, suggested response, and next best action.

Only an Agent can call the analysis endpoint, and the backend checks that the ticket is assigned to that agent. Analysis is returned to the frontend but is not persisted. Suggested responses are not sent automatically, and AI output does not change ticket status or priority.

## 11. Authentication and security

- The backend issues signed JWT bearer tokens with user ID, name, email, and role claims. The configured issuer, audience, signature, and token lifetime are validated by the API.
- Passwords are stored as hashes using ASP.NET Core Identity's `PasswordHasher<User>`.
- Controllers enforce Customer, Agent, or Admin roles with authorization attributes; application and ticket services also apply owner/assignment checks where implemented.
- The frontend stores the current token in session storage through the existing AuthContext and sends it as `Authorization: Bearer …` for protected API requests.
- Admin application and document responses do not include customer names, email addresses, or customer IDs. Document responses contain metadata, not file contents or server paths.
- KYC files are stored on the API server's filesystem. No API route currently serves those files.
- Ticket subject and description are sent to Gemini for AI analysis. Do not include sensitive account credentials or secrets in ticket text.

Client-side role protection complements but does not replace backend authorization.

## 12. Installation and local setup

### Requirements

- .NET 11 SDK. All backend projects target `net11.0`.
- Node.js and npm. The frontend was inspected with Node 20 and npm 10.
- PostgreSQL server.
- Git.
- `dotnet-ef` 11.0.0 for applying the existing EF Core migrations. The API and Infrastructure projects reference EF Core Design 11.0.0.

No Docker Compose configuration is present in the repository. PostgreSQL must be installed or otherwise made available separately.

### Clone and create the database

```powershell
git clone https://github.com/shrenirao/bankflow-digital-banking.git
Set-Location .\bankflow-digital-banking

# Start PostgreSQL first, then create the local database.
psql -h localhost -p 5432 -U postgres -c "CREATE DATABASE bankflow;"
```

If the database already exists, skip the `CREATE DATABASE` command.

### Configure backend secrets for local development

The API project has a `UserSecretsId`. From its directory, configure the complete local PostgreSQL connection string and JWT settings in User Secrets; do not put credentials in tracked configuration:

```powershell
Set-Location .\backend\BankFlow.API
$env:ASPNETCORE_ENVIRONMENT = "Development"

dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=bankflow;Username=postgres;Password=<your-local-postgres-password>"
dotnet user-secrets set "Jwt:Issuer" "BankFlow.Local"
dotnet user-secrets set "Jwt:Audience" "BankFlow.Local"
dotnet user-secrets set "Jwt:ExpiryMinutes" "60"

# Generate and store a Base64-encoded 32-byte key using a cryptographic RNG.
$keyBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($keyBytes)
$jwtKey = [Convert]::ToBase64String($keyBytes)
dotnet user-secrets set "Jwt:Key" $jwtKey
Remove-Variable jwtKey, keyBytes
$rng.Dispose()

# Required only when using Gemini AI analysis:
dotnet user-secrets set "Gemini:ApiKey" "<your-Gemini-API-key>"
# Optional; the backend has a default model if this is omitted:
dotnet user-secrets set "Gemini:Model" "gemini-3.1-flash-lite"
```

Replace placeholders locally. Never paste secrets into the README, source code, issue reports, or commits. The Gemini API key is needed for AI analysis, not for the non-AI application workflows.

The API project already has a `UserSecretsId`; ASP.NET Core loads User Secrets automatically in the Development environment. The JWT key must be Base64-encoded key material that decodes to at least 32 bytes. The API fails during startup if it is missing, malformed, or too short.

The `appsettings.json` connection-string entry is intentionally empty. The API fails at startup if a valid connection string is not supplied through User Secrets or deployment configuration.

### Install EF Core tools and apply migrations

```powershell
dotnet tool install --global dotnet-ef --version 11.0.0
# Run from the repository root.
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet ef database update --project .\backend\BankFlow.Infrastructure\BankFlow.Infrastructure.csproj --startup-project .\backend\BankFlow.API\BankFlow.API.csproj --context BankFlowDbContext
```

Skip the tool installation if `dotnet ef --version` already reports 11.0.0.

## 13. Environment variable configuration

ASP.NET Core environment variables use double underscores to represent configuration sections. User Secrets are recommended for local development; environment variables can be used by deployment systems.

| Configuration key | Environment variable | Purpose |
|---|---|---|
| `ConnectionStrings:DefaultConnection` | `ConnectionStrings__DefaultConnection` | PostgreSQL connection string. |
| `Jwt:Key` | `Jwt__Key` | Base64-encoded JWT signing key; must decode to at least 32 bytes. Required by the API. |
| `Jwt:Issuer` | `Jwt__Issuer` | JWT issuer. |
| `Jwt:Audience` | `Jwt__Audience` | JWT audience. |
| `Jwt:ExpiryMinutes` | `Jwt__ExpiryMinutes` | Token lifetime in minutes; defaults to `60` in AuthService. |
| `Gemini:ApiKey` | `Gemini__ApiKey` | Gemini credential, required when using AI analysis. |
| `Gemini:Model` | `Gemini__Model` | Gemini model name; defaults in the backend if omitted. |
| `VITE_API_BASE_URL` | `VITE_API_BASE_URL` | Frontend API base path; defaults to `/api`. |
| `BANKFLOW_API_PROXY_TARGET` | `BANKFLOW_API_PROXY_TARGET` | Vite development proxy target; defaults to `http://localhost:5175`. |

The existing [frontend/.env.example](./frontend/.env.example) contains only local, non-secret frontend settings. The Vite development proxy forwards `/api` requests to the backend.

For deployment, configure `ConnectionStrings__DefaultConnection` with the complete PostgreSQL connection string in the deployment environment or secret manager. ASP.NET Core environment variables override `appsettings.json`. Never commit connection strings containing credentials.

Configure `Jwt__Key` in the deployment environment or secret manager with a Base64-encoded cryptographically random key of at least 32 bytes. Never commit signing keys or put them in tracked configuration files.

## 14. Running the frontend and backend

Start the backend from the repository root using the HTTP launch profile (port 5175, matching the Vite proxy):

```powershell
dotnet run --project .\backend\BankFlow.API\BankFlow.API.csproj --launch-profile http
```

Swagger/OpenAPI is enabled in the Development environment. The API launch settings also define an HTTPS profile at `https://localhost:7189`.

In a second PowerShell window:

```powershell
Set-Location .\frontend
npm ci

# Optional: copy the documented local proxy defaults for editing.
Copy-Item .env.example .env.local

npm run dev
```

Vite prints the local frontend URL when it starts (normally `http://localhost:5173`). The frontend can also use its built-in `/api` base URL and proxy defaults without an `.env.local` file.

## 15. Testing instructions

The repository currently has no backend test project and no frontend `test` script. Available project checks are:

```powershell
dotnet build .\backend\BankFlow.slnx

Set-Location .\frontend
npm ci
npm run build
npm run lint
```

For end-to-end verification, run PostgreSQL and the API, then test role-specific workflows with accounts for Customer, Agent, and Admin. AI analysis additionally requires a valid Gemini API key. Swagger is enabled only in Development.

## 16. Current limitations and future enhancements

- **No real banking transactions or payments.** Products and applications are workflow data, not a connection to a banking core or payment processor.
- **No real Aadhaar/PAN verification.** Customers upload documents and Admins set review statuses; no identity verification provider is integrated.
- **No document preview or download.** The Admin API returns metadata only. A protected backend file endpoint would be needed to review document contents in the Admin UI.
- **No customer document history endpoint.** The customer upload confirmation is held in the current frontend page session.
- **No live chat or ticket reply thread.** Support currently consists of ticket creation/listing, Agent status/priority management, and optional AI analysis.
- **AI results are not persisted or sent automatically.** Agents must review and act on suggestions themselves.
- **Admin list responses omit customer identity.** Application and document review screens cannot display customer names, emails, or customer IDs from these endpoints.
- **Notifications are not fully integrated into the customer dashboard.** The backend exposes customer notification endpoints, but the dashboard unread count remains mock data.
- **Lists are unpaginated.** The current application, document, and ticket list endpoints return complete collections.

Potential future work includes protected document retrieval, customer identity fields for Admin review where policy permits, paginated queues, ticket reply functionality, real KYC verification, payment integrations, and automated backend/frontend tests.
