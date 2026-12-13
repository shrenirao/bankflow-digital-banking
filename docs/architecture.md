# BankFlow architecture

BankFlow is a layered .NET Web API with a React single-page application. The backend is organized as a modular monolith: the projects separate responsibilities and dependency direction, but the application runs as one API process and shares one PostgreSQL database.

## Context and runtime components

```mermaid
flowchart LR
    Customer["Customer browser"]
    Agent["Agent browser"]
    Admin["Admin browser"]
    Frontend["React + TypeScript frontend<br/>Vite development server"]
    API["BankFlow.API<br/>ASP.NET Core controllers"]
    Application["BankFlow.Application<br/>DTOs and service contracts"]
    Domain["BankFlow.Domain<br/>entities and enums"]
    Infrastructure["BankFlow.Infrastructure<br/>services and EF Core"]
    Database[("PostgreSQL")]
    Gemini["Google Gemini API"]

    Customer --> Frontend
    Agent --> Frontend
    Admin --> Frontend
    Frontend -->|"HTTP; JWT bearer for protected routes"| API
    API --> Application
    API -->|"dependency injection"| Infrastructure
    Infrastructure -->|"implements contracts"| Application
    Application --> Domain
    Infrastructure --> Domain
    Infrastructure -->|"EF Core / Npgsql"| Database
    Infrastructure -->|"HttpClient; ticket analysis"| Gemini
```

In development, Vite proxies `/api` requests to the API's HTTP launch profile at `http://localhost:5175`. The frontend API service attaches the bearer token from the existing authentication context for protected operations. In production, the frontend and API need to be deployed with an appropriate API origin/proxy and HTTPS configuration.

## Backend project responsibilities

| Project | Responsibility | References |
|---|---|---|
| `BankFlow.API` | ASP.NET Core startup, controllers, JWT bearer validation, role authorization, Swagger in Development, dependency injection, and HTTP response handling. | Application and Infrastructure |
| `BankFlow.Application` | Service interfaces and request/response DTOs shared across the API and infrastructure implementations. | Domain |
| `BankFlow.Domain` | Core entities, user roles, and application/document/ticket state and type enums. | No project references |
| `BankFlow.Infrastructure` | Application service implementations, EF Core `BankFlowDbContext`, PostgreSQL provider, migrations, password hashing, local KYC file storage, and Gemini integration. | Application and Domain |

Dependency direction is kept inward: the API depends on the Application contracts and the Infrastructure implementations; Infrastructure implements Application contracts; both Application and Infrastructure use Domain types. The Domain project does not depend on ASP.NET Core, EF Core, or the frontend.

## Frontend structure

The React application contains role-specific page routes for Customer, Agent, and Admin. `ProtectedRoute` uses the existing authentication context and role to gate route rendering. Shared authenticated API calls are centralized in `frontend/src/services/dashboardApi.ts`; token parsing and session handling are in the authentication service/context. The Vite proxy and frontend environment configuration are in `frontend/vite.config.ts` and `frontend/.env.example`.

The Customer dashboard covers products, applications and history, KYC upload, and support tickets. The Agent workspace handles ticket queues, ownership through updates, and optional AI analysis. The Admin workspace handles application and document metadata reviews. Backend authorization remains the security boundary; hiding a route in the browser is not authorization.

## Data and persistence

Entity configuration, relationships, enum conversions, and PostgreSQL context are defined in `BankFlow.Infrastructure/Persistence/BankFlowDbContext.cs`. EF Core migrations are under `BankFlow.Infrastructure/Persistence/Migrations`.

```mermaid
erDiagram
    USER ||--o{ BANKING_APPLICATION : customer
    PRODUCT ||--o{ BANKING_APPLICATION : product
    BANKING_APPLICATION ||--o{ APPLICATION_HISTORY : history
    BANKING_APPLICATION ||--o{ KYC_DOCUMENT : documents
    USER ||--o{ NOTIFICATION : recipient
    USER ||--o{ SUPPORT_TICKET : customer
    USER o|--o{ SUPPORT_TICKET : assigned_agent

    USER {
        uuid Id PK
        string FullName
        string Email
        string PasswordHash
        int Role
        bool IsActive
    }
    PRODUCT {
        uuid Id PK
        string Name
        int ProductType
        string Description
        bool IsActive
    }
    BANKING_APPLICATION {
        uuid Id PK
        string ApplicationNumber
        uuid CustomerId FK
        uuid ProductId FK
        int Status
        datetime SubmittedAt
        string DecisionReason
        uuid ReviewedBy
    }
    APPLICATION_HISTORY {
        uuid Id PK
        uuid ApplicationId FK
        int PreviousStatus
        int NewStatus
        string Reason
        uuid ChangedBy
        datetime ChangedAt
    }
    KYC_DOCUMENT {
        uuid Id PK
        uuid ApplicationId FK
        uuid UploadedBy
        string FileName
        int DocumentType
        int Status
        long FileSize
        datetime UploadedAt
        string ReviewReason
    }
    SUPPORT_TICKET {
        uuid Id PK
        string TicketNumber
        uuid CustomerId FK
        uuid AssignedAgentId FK
        string Subject
        string Description
        int Status
        int Priority
        datetime CreatedAt
    }
    NOTIFICATION {
        uuid Id PK
        uuid UserId FK
        string Title
        string Message
        bool IsRead
        datetime CreatedAt
    }
```

The diagram shows configured foreign-key relationships. `ApplicationHistory.ChangedBy`, `KycDocument.UploadedBy`, and `BankingApplication.ReviewedBy` are ID fields, but the current EF model does not configure them as user relationships. Relationships are represented in the model as one-to-many even where a particular record may have zero related rows.

Several enum properties are converted to strings for database persistence. API JSON uses numeric values by default. KYC file content is stored on the API server's filesystem under the configured upload directory while metadata is stored in PostgreSQL. There is no API endpoint to preview or download those files.

## Authentication and authorization

Registration and login are public endpoints. Successful authentication returns a JWT in `{ message, token }`. Protected API calls use JWT bearer authentication; controller authorization attributes enforce Customer, Agent, or Admin roles. Application ownership, ticket assignment, and notification ownership are additionally checked by service/controller logic where applicable.

The API's JWT settings are supplied through .NET configuration (`Jwt:Key`, `Jwt:Issuer`, `Jwt:Audience`, and `Jwt:ExpiryMinutes`). Passwords are hashed with ASP.NET Core Identity's `PasswordHasher<User>`. Never commit signing keys, database passwords, or Gemini credentials; use .NET User Secrets locally and managed secret configuration in deployed environments.

## Application and integration flows

### Application and document review

1. A Customer browses products and creates an application.
2. The Customer can upload an allowed KYC document to an owned application.
3. An Admin lists all applications and can review only Submitted or UnderReview applications.
4. The Admin can set DocumentsRequired, Approved, or Rejected with a required reason. The backend records a history entry and creates a notification.
5. Admin document review is limited to Pending documents, which can become Verified or Rejected with a required reason.

The Admin list responses do not include customer identity. Document review is metadata-only because there is no protected file retrieval endpoint.

### Support and AI

1. A Customer creates a ticket. It begins Open, Medium priority, and unassigned.
2. Agents can see the ticket queue. The first successful update of an unassigned ticket assigns it to the updating agent.
3. An Agent may update status and priority only for a ticket assigned to them; the service prevents updates to another agent's ticket.
4. The assigned Agent may request AI analysis. The backend sends ticket context to Gemini and returns a summary, sentiment, suggested response, and next best action.
5. AI analysis is not persisted, does not update ticket fields, and does not send a response to the Customer.

## External integrations and deployment boundaries

- **PostgreSQL:** Relational persistence through EF Core and Npgsql. Connection configuration uses `ConnectionStrings:DefaultConnection`.
- **Gemini:** The Infrastructure service makes an outbound HTTP request for ticket analysis. Configure `Gemini:ApiKey`; a model default is provided by the backend.
- **KYC storage:** Local server filesystem storage, not object storage. Deployments with multiple API instances or ephemeral filesystems need a durable shared storage solution before relying on uploaded content.
- **No banking core/payment processor:** Product applications do not create bank accounts or move money.

See the root [README](../README.md) for setup instructions and [API design](./docs/api-design.md) for route contracts.
