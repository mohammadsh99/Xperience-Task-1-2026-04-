# Event RSVP Manager

Event RSVP Manager is a full-stack application for creating events, inviting participants with unique tokens, and managing RSVP responses with capacity and waitlist rules.

## Project Overview

- Hosts can create events and manage event status.
- Hosts can generate invitation links by email.
- Invitees can submit and update RSVP using token links.
- Capacity is enforced for YES responses, with automatic waitlist placement.
- If a confirmed attendee switches to NO, the next waitlisted attendee is promoted.

## Feature Summary

- Event creation with title, description, date/time, location, host email, optional capacity.
- Event status management: OPEN, CLOSED, CANCELLED, STARTED.
- Invitation generation with unique token per invitation.
- RSVP submission and update with statuses:
  - YES_CONFIRMED
  - YES_WAITLISTED
  - NO
  - MAYBE
- RSVP lock behavior after event start time.

## Architecture Summary

### Backend

- Stack: Java 17, Spring Boot 4, Spring Data JPA, PostgreSQL.
- Layers:
  - Domain entities and enums
  - Repository interfaces
  - Service layer (business rules and transactions)
  - REST controllers

### Frontend

- Stack: React + TypeScript + Vite.
- Structure:
  - Minimal page components for host and invitee flows
  - API service layer for backend communication
  - Lightweight local storage utility for dashboard continuity

## Backend Endpoints

### Event

- POST /events
  - Create event
- PATCH /events/{id}/close
  - Close event
- PATCH /events/{id}/cancel
  - Cancel event

### Invitation

- POST /events/{id}/invitations
  - Create invitations for an event

### RSVP

- POST /rsvp/{token}
  - Submit RSVP
- PATCH /rsvp/{token}
  - Update RSVP

## Frontend Pages

- Host Create Event page (/)
  - Create event form and submit flow
- Host Dashboard page (/host/dashboard)
  - Event details, invitation creation, close/cancel controls, RSVP summary snapshot
- Invitee RSVP page (/rsvp/{token})
  - Submit and update RSVP by invitation token

## Local Setup Instructions

### Prerequisites

- Java 17+
- Node.js 20+
- PostgreSQL running locally

### 1. Clone

```bash
git clone https://github.com/mohammadsh99/Xperience-Task-1-2026-04-.git
cd Xperience-Task-1-2026-04
```

### 2. Create database and schema

```sql
CREATE DATABASE hero;
CREATE SCHEMA hero;
```

Default backend DB settings are configured in [hero-backend/src/main/resources/application.yml](hero-backend/src/main/resources/application.yml).

### 3. Install frontend dependencies

```bash
cd hero-frontend
npm install
cd ..
```

### 4. Run app

Option A (Windows):

```powershell
.\start.ps1
```

Option B (manual):

```bash
cd hero-backend
./mvnw spring-boot:run
```

```bash
cd hero-frontend
npm run dev
```

Default local URLs:

- Backend: http://localhost:8280
- Frontend: http://localhost:5171

### 5. Frontend API base URL

Frontend uses `VITE_API_BASE_URL` if provided, otherwise defaults to `http://localhost:8080`.

Recommended local env file [hero-frontend/.env.local](hero-frontend/.env.local):

```env
VITE_API_BASE_URL=http://localhost:8280
```

## Manual Testing Checklist

### Event creation

- [ ] Create event with required fields.
- [ ] Create event with optional capacity.
- [ ] Verify event appears with OPEN status.

### Invitation flow

- [ ] Open host dashboard for created event.
- [ ] Create invitations with multiple emails.
- [ ] Verify each invitation has a unique RSVP token link.

### RSVP submit and update

- [ ] Submit RSVP as YES from invitee token page.
- [ ] Update RSVP from YES to MAYBE or NO before event start.
- [ ] Verify status updates are returned and reflected.

### Capacity and waitlist

- [ ] Create event with small capacity (for example 1).
- [ ] Submit first YES and verify YES_CONFIRMED.
- [ ] Submit second YES and verify YES_WAITLISTED.
- [ ] Change confirmed RSVP to NO and verify waitlisted RSVP is promoted.

### Close and cancel

- [ ] Close event and verify RSVP submit/update is rejected.
- [ ] Cancel event and verify RSVP submit/update is rejected.

### Lock after start

- [ ] Create event in the near future and submit RSVP before start.
- [ ] After start time passes, verify RSVP submit/update is rejected.

## Known Limitations

- No authentication/authorization layer yet.
- Host dashboard RSVP summary uses local snapshots from this browser session and not a dedicated backend read endpoint.
- No real email delivery service; invitation links are generated and displayed only.
- No automated integration or end-to-end test suite yet.

## Future Improvements

- Add authenticated host and invitee access control.
- Add dashboard read endpoints for server-authoritative attendee/waitlist views.
- Add pagination/filtering for events, invitations, and RSVP records.
- Add automated test coverage (backend service/controller tests and frontend flow tests).
- Add production-grade observability, validation hardening, and API documentation.
