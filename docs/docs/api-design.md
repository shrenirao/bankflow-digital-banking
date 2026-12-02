Authentication
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me


Products
GET /api/products
GET /api/products/{id}


Applications
POST /api/applications
GET /api/applications/my
GET /api/applications/{id}
GET /api/admin/applications
PATCH /api/admin/applications/{id}/status


Documents
POST /api/applications/{id}/documents
GET  /api/applications/{id}/documents


Tickets
POST /api/tickets
GET  /api/tickets/my
GET  /api/agent/tickets
GET  /api/tickets/{id}
POST /api/tickets/{id}/messages
PATCH /api/tickets/{id}/status
PATCH /api/tickets/{id}/assign


AI
POST /api/ai/tickets/{id}/analyze
POST /api/ai/tickets/{id}/suggest-response
POST /api/ai/tickets/{id}/next-actions