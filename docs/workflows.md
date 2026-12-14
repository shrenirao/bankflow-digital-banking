# User workflows

This document describes the workflows implemented by the current API and frontend. See [API design](./docs/api-design.md) for request and response contracts.

## Customer application and KYC

1. A Customer registers and signs in.
2. The Customer browses the available banking products.
3. The Customer submits an application for a product.
4. The Customer tracks their application and views its status history.
5. The Customer can upload a PDF, JPG/JPEG, or PNG KYC document to an owned application.
6. An Admin reviews the application. Only Submitted or UnderReview applications may be moved to DocumentsRequired, Approved, or Rejected. A review reason is required.
7. An Admin can separately review a Pending document as Verified or Rejected, also with a required reason.
8. The backend records application status history and creates a notification for an application review.

The current Admin API returns application and document metadata without customer identity. It has no document preview or download route.

## Support ticket and AI analysis

1. A Customer creates a ticket with a subject and description.
2. A new ticket is Open, Medium priority, and unassigned.
3. An Agent views the ticket queue. The workspace identifies whether a ticket is unassigned, assigned to the current agent, or assigned to another agent.
4. An Agent can update an unassigned ticket's status and priority. The first successful update assigns the ticket to that agent. Only the assigned agent may update it afterward.
5. The assigned Agent may request AI analysis of the ticket.
6. The API returns a summary, sentiment, suggested response, and next best action. The Agent reviews the result and decides what action to take.

AI output is not saved, sent to the Customer, or used to change ticket state automatically. The application currently has no ticket reply thread, live chat, or separate claim-ticket endpoint.

## Roles and routes

- **Customer:** Customer dashboard and customer-owned applications, documents, tickets, and notifications.
- **Agent:** Agent ticket workspace and assigned-ticket actions.
- **Admin:** Application and KYC document review workspace.

The frontend protects role-specific routes for navigation and UX. The API independently enforces authentication, role, and relevant ownership/assignment requirements.

## Notifications

The API provides customer endpoints to list notifications and mark a notification read. Application reviews create notification records. The customer dashboard's current notification count remains mock data and is not connected to the notification endpoints.
