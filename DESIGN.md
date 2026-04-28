## 1. Setup

This project uses the existing full-stack scaffold:

- Backend: Java 17, Spring Boot 4, Spring MVC, Spring Data JPA
- Database: PostgreSQL
- Frontend: React 19, TypeScript, Vite

This phase is design-only, and no backend or frontend implementation should be changed yet.

## 2. Raw Feature Brief

The system supports creating events with a title, description, date/time, location, and optional capacity.
Each event is owned by a host.
The host sends invitations by email.
Each invitee receives a unique invitation link.
Invitees can respond with RSVP options: Yes, No, or Maybe.
The host has a dashboard showing RSVP counts and the attendee list.
When event capacity is reached, additional Yes responses are placed on a waitlist.
If a confirmed spot becomes available, the next waitlisted person is automatically promoted.
The host can cancel or close the event.
Invitees can change their RSVP before the event start time.
After the event start time, all RSVPs are locked.

## 3. Problem Statement

Managing event attendance manually is error-prone, time-consuming, and difficult to keep consistent as responses change.
Hosts often lack reliable, up-to-date visibility into who is actually attending, which makes planning and coordination uncertain.
Without strict attendance tracking, events can exceed capacity, creating operational and logistical issues.
Waitlists are frequently handled in an unstructured way, which leads to confusion and unfair or inconsistent participant handling.
RSVP behavior is also hard to govern manually, including enforcing time-based rules such as preventing response changes after an event has started.

## 4. Goals and Non-Goals

### Goals

- Event creation and management
- Sending invitations
- RSVP handling (Yes / No / Maybe)
- Host dashboard (counts and attendee list)
- Capacity enforcement
- Waitlist handling and automatic promotion
- RSVP updates before event start
- Locking RSVPs after event start
- Host ability to cancel or close event

### Non-Goals

- No real email delivery system (can be simulated)
- No advanced authentication system
- No calendar integrations (Google Calendar, etc.)
- No payment or ticketing system
- No advanced analytics or reporting

## 5. Context and Constraints

### Context

- The project is built on a provided full-stack scaffold.
- Backend uses Spring Boot (Java).
- Frontend uses React with TypeScript.
- Database is PostgreSQL.
- This is a design-first task before implementation.

### Constraints

- Must use the given technology stack.
- Must integrate with the existing project structure.
- No major architectural changes (for example, no switching to microservices).
- Keep the system simple and aligned with the current setup.
- Focus on correctness and clarity over complexity.

## 6. Facts, Assumptions, and Open Questions

### Facts

- Events include title, description, date/time, location, and optional capacity.
- Each event has a host owner.
- Invitations are sent via email.
- Each invitee gets a unique link.
- RSVP options are Yes, No, and Maybe.
- The host dashboard shows RSVP counts and attendee list.
- When capacity is reached, additional Yes responses go to a waitlist.
- Waitlisted invitees are automatically promoted when a spot is freed.
- The host can cancel or close an event.
- Invitees can change RSVP before event start.
- All RSVPs are locked after event start time.

### Assumptions

- A single invite corresponds to a single invitee email.
- Event date/time is stored with enough precision to enforce RSVP locking.
- Capacity, when provided, applies to confirmed Yes responses.
- Waitlist order is deterministic and based on RSVP request sequence.
- Canceling and closing an event are distinct states with different host actions.

### Open Questions

- RSVP rules: Can an invitee change from Yes to Maybe or No at any time before start, and are there any limits on repeated changes?
- Capacity handling: If capacity is omitted, is attendance unlimited?
- Waitlist behavior: Should Maybe responses ever affect waitlist position or promotion logic?
- Waitlist behavior: What should happen if multiple spots open at the same time?
- Invitee identification: Is invitee identity based only on email link, or should account-based identity also be supported?
- Invitee identification: Can the same email be invited more than once to the same event?

## 7. Actors and Workflows

### Actors

- Host: Creates and manages events, sends invitations, monitors attendance, and can cancel or close events.
- Invitee: Receives an invitation link, submits an RSVP, and can update RSVP before the event starts.
- System: Stores event and invitation data, enforces RSVP rules, applies capacity limits, manages waitlist order, and locks RSVPs after event start.

### Workflows

#### Event creation

1. Host enters event details (title, description, date/time, location, optional capacity).
2. Host submits the event.
3. System creates the event and assigns ownership to the host.

#### Sending invitations

1. Host provides invitee email addresses.
2. Host triggers invitation sending.
3. System creates one unique invitation link per invitee.
4. System records invitations as pending response.

#### RSVP submission (Yes / No / Maybe)

1. Invitee opens the unique invitation link.
2. Invitee selects Yes, No, or Maybe.
3. System validates that RSVPs are still open for the event.
4. System records the RSVP and updates host-visible counts and attendee/waitlist status.

#### RSVP update

1. Invitee revisits the invitation link before event start.
2. Invitee changes RSVP selection.
3. System validates that the event has not started.
4. System updates RSVP status and recalculates attendance and waitlist state.

#### Waitlist handling and promotion

1. Invitee selects Yes when capacity is already full.
2. System places the invitee on the waitlist.
3. A confirmed Yes spot becomes available (for example, due to RSVP change).
4. System promotes the next waitlisted invitee to confirmed attendance.
5. System updates counts and host attendee/waitlist views.

#### Locking RSVPs after event start

1. Event start time is reached.
2. System transitions RSVP state to locked.
3. Any new RSVP submissions or updates are rejected.
4. Existing RSVP records remain unchanged after lock.

#### Event cancellation or closure

1. Host chooses to cancel or close the event.
2. System updates event status.
3. System stops further RSVP changes for that event.
4. Host dashboard reflects final event state and attendance information.

## 8. Invariants

- Capacity Limit Invariant: For any event with defined capacity, the number of confirmed Yes RSVPs must never exceed that capacity.
- Unlimited Capacity Invariant: For any event without defined capacity, no capacity-based rejection or waitlist placement must ever be enforced.
- Single RSVP State Invariant: Each invitee must have exactly one active RSVP state per event at all times (Yes, No, or Maybe).
- RSVP Lock Invariant: After event start time, RSVP creation or modification must never be allowed.
- Pre-Start Mutability Invariant: Before event start time, RSVP updates must never violate lock rules or bypass capacity and waitlist rules.
- Waitlist Eligibility Invariant: When capacity is full, a new Yes response must never be recorded as confirmed attendance and must be treated as waitlisted.
- Waitlist Promotion Invariant: A freed confirmed spot must never remain unfilled while eligible waitlisted invitees exist.
- Waitlist Order Invariant: Promotion from waitlist must never violate the defined waitlist ordering policy.
- Event State Finality Invariant: Cancelled or closed events must never accept new invitations, new RSVPs, or RSVP updates.
- Host Ownership Invariant: Event-level management actions must never be executable by anyone other than the owning host.
- Invitee Scope Invariant: An invitee must never be able to submit or modify RSVP data for another invitee.
- Invitation Link Uniqueness Invariant: A unique invitation link must never resolve to more than one invitee for the same event.

## 9. First-Pass Architecture

### 1. High-Level Components

- React frontend: User interface for hosts and invitees.
- Spring Boot backend: API and business processing layer.
- PostgreSQL database: Persistent storage for events, invitations, RSVPs, and waitlist state.

### 2. Backend Structure

- Controllers: Receive HTTP requests from the frontend and return HTTP responses.
- Services: Apply business rules and coordinate operations across modules.
- Repositories: Read and write persistent data in PostgreSQL.

### 3. Core Modules

- Event management: Create events, update event status, and manage event ownership.
- Invitation management: Create and track invitations and unique invitee links.
- RSVP management: Record RSVP selections and enforce RSVP state rules.
- Waitlist handling: Place overflow Yes responses on waitlist and manage promotion to confirmed attendance.

### 4. Basic Data Flow

1. The frontend sends an HTTP request to the backend for a user action.
2. A backend controller receives the request and routes it to the relevant service.
3. The service validates rules and calls repositories as needed.
4. Repositories execute database operations in PostgreSQL.
5. The database returns results to repositories, then to services.
6. Services prepare the operation result and pass it to controllers.
7. Controllers return an HTTP response to the frontend.
8. The frontend updates the displayed state based on the response.

## 10. Data Ownership and State Model

### 1. Data Ownership

- Event: Owned by the host who created the event.
- Invitation: Owned by the event host and tied to one invitee identity.
- RSVP: Owned by the invitee invitation record and scoped to a single event.

### 2. Event State Model

- OPEN: Event accepts RSVP submissions and updates, subject to capacity and rules.
- CLOSED: Event remains visible but no longer accepts RSVP changes.
- CANCELLED: Event is terminated and no RSVP activity is allowed.
- STARTED (LOCKED): Event start time has been reached and all RSVP changes are locked.

### 3. RSVP State Model

- YES_CONFIRMED: Invitee accepted and is counted within capacity.
- YES_WAITLISTED: Invitee accepted but is currently outside available capacity.
- NO: Invitee declined attendance.
- MAYBE: Invitee has not confirmed attendance.

### 4. State Transitions

1. RSVP submission transition: Invitee submits Yes, No, or Maybe from initial invitation state.
2. Capacity transition: A Yes submission becomes YES_CONFIRMED when capacity is available, otherwise YES_WAITLISTED.
3. Release-and-promotion transition: When a YES_CONFIRMED RSVP changes to NO, the next eligible YES_WAITLISTED RSVP is promoted to YES_CONFIRMED.
4. Time-lock transition: At event start time, the event enters STARTED (LOCKED), after which RSVP changes are not allowed.

## 11. Trust Boundaries and Security Notes

### 1. Role Separation

- Host: Can create and manage events, send invitations, view event attendance data, and change event state (cancel or close).
- Invitee: Can access invitation-specific event details and submit or update only their own RSVP before lock conditions apply.

### 2. Access Control

- Only the host of an event is allowed to cancel or close that event.
- Invitees are allowed to read and modify only their own RSVP record.
- Invitees are not allowed to perform host-level event management actions.

### 3. Invitation Token

- Each invitee is identified by a unique invitation token.
- The token defines invitee scope for RSVP access.
- The token must be validated on every invitee request that reads or changes RSVP data.

### 4. Validation Rules

- No RSVP submission or update is allowed without a valid invitation token.
- No RSVP updates are allowed after the event start time.
- No RSVP or event-participation actions are allowed when the event is closed or cancelled.

## 12. Concurrency and Correctness Notes

### 1. Simultaneous RSVP Submissions

When two invitees submit Yes at nearly the same time for the last available spot, both requests can observe the same pre-update capacity if processed independently.
Correct behavior requires a single final outcome: one invitee is confirmed and the other is placed on the waitlist.
The system must prevent both requests from being confirmed for the final slot.

### 2. Waitlist Promotion Race

A race can occur when a confirmed invitee changes to No at the same time another invitee submits Yes.
If these updates are not coordinated, the system can over-allocate confirmations or apply promotion inconsistently.
Correct behavior requires capacity and waitlist decisions to be resolved atomically so the final state remains valid and within limits.

### 3. Correctness Mechanisms

- Use database transactions so each RSVP-changing operation is applied as one atomic unit.
- Re-check capacity inside the transaction before deciding between confirmed attendance and waitlist placement.
- Apply controlled concurrency strategy for contested updates, including optimistic locking or pessimistic locking.
- Commit only states that satisfy capacity and waitlist invariants; otherwise retry or reject conflicting updates.

## 13. Scalability and Multi-Tenancy Notes

### 1. Scalability

- The system must handle growth in total events, invitations, and RSVP records without degrading core event and RSVP operations.
- Query paths used by host dashboards and invitee access should remain efficient as data volume increases.
- Indexing should be used on high-access fields such as eventId, invitee email, and invitation token.
- Dashboard-style list views should use pagination to limit payload size and maintain stable response times.

### 2. Multi-Tenancy

- Each host manages an independent set of events under their ownership.
- Tenant separation is logical: data is stored in shared infrastructure but segmented by host ownership boundaries.
- Operations executed by one host must not affect or expose another host's event data.

### 3. Data Isolation

- Host-level access is restricted to events owned by that host.
- Invitee-level access is restricted to RSVP actions and views authorized by that invitee's token.
- Cross-host and cross-invitee data access must never be allowed.

## 14. Risks and Failure Notes

- Duplicate invitations: The same email may be invited multiple times to one event, creating multiple active invitation records for one person.
  Impact: RSVP counts, attendee visibility, and waitlist ordering can become inconsistent or misleading.

- Invalid or expired invitation tokens: Invitees may attempt access with malformed, revoked, or outdated tokens.
  Impact: Legitimate RSVP operations can fail, and unauthorized access attempts can increase operational noise.

- Capacity inconsistencies due to race conditions: Concurrent RSVP updates can evaluate capacity on stale state.
  Impact: Confirmed Yes responses may exceed capacity, violating attendance constraints.

- Time-related issues: Timezone mismatches or incorrect time normalization can cause lock checks to run at the wrong moment.
  Impact: RSVP updates may be incorrectly allowed after start or blocked before start.

- Event cancellation during active RSVP submissions: Event state can change while invitee requests are still in progress.
  Impact: Partial or contradictory outcomes can appear, such as accepted RSVP changes for cancelled events.

- Waitlist promotion failures: Promotion steps can fail or be interrupted after a spot becomes available.
  Impact: Available capacity may remain unused while eligible waitlisted invitees are not advanced.

## 15. Alternatives and Tradeoffs

### 1. Invitee Identification

- Option A: Token-based identification
  Difference: Access is tied to a unique invitation token per invitee and does not require account management.
- Option B: User-account identification
  Difference: Access is tied to authenticated user identities and requires account lifecycle handling.
- Chosen: Option A (token-based)
  Why: It matches the invitation-link requirement, keeps scope focused, and avoids introducing account complexity.

### 2. Waitlist Handling

- Option A: Separate waitlist table
  Difference: Waitlist records are stored in a dedicated structure, separate from RSVP records.
- Option B: Waitlist as RSVP status field
  Difference: Waitlist state is represented directly in RSVP state (for example, YES_WAITLISTED).
- Chosen: Option B (status field in RSVP)
  Why: It keeps RSVP and waitlist state in one place, reduces data duplication, and simplifies state transitions.

### 3. Capacity Enforcement

- Option A: Simple capacity check
  Difference: Capacity is checked once before write operations, without strict contention control.
- Option B: Transactional enforcement
  Difference: Capacity is validated and committed atomically with RSVP updates under concurrency control.
- Chosen: Option B (transactional enforcement)
  Why: It preserves correctness under concurrent updates and prevents over-allocation.

## 16. Rollout / Migration Notes

### Phase 1: Database Setup

1. Define the initial relational schema for Event, Invitation, and RSVP.
2. Create the three tables with required keys and relationships.
3. Apply basic constraints needed for data integrity and ownership linkage.

### Phase 2: Backend Development

1. Create persistence entities for Event, Invitation, and RSVP.
2. Create repository interfaces for database access operations.
3. Implement the service layer for event, invitation, and RSVP operations.
4. Add REST controllers to expose host and invitee workflows.

### Phase 3: Business Logic

1. Implement RSVP submission and update rules.
2. Implement capacity checks for confirmed attendance decisions.
3. Implement waitlist placement and promotion behavior.
4. Enforce event-state and start-time locking rules during all RSVP changes.

### Phase 4: Frontend Development

1. Build event creation and event management UI for hosts.
2. Build invitee RSVP page for Yes / No / Maybe submission and update.
3. Build host dashboard views for RSVP counts, attendee list, and waitlist visibility.

### Phase 5: Testing

1. Validate event creation, invitation, and RSVP core workflows end to end.
2. Validate waitlist placement and automatic promotion behavior.
3. Validate locking behavior after event start time.
4. Validate state restrictions for closed and cancelled events.

## 17. Complete Draft Summary

This design defines a focused Event RSVP Manager that supports event hosting, invitations, RSVP collection, capacity control, and waitlist promotion. The core domain is centered on four connected components: Event, Invitation, RSVP, and Waitlist. The model emphasizes correctness through explicit invariants, clear event and RSVP state definitions, and concurrency-aware handling for contested updates such as last-spot allocation and promotion races. Overall, the draft prioritizes a simple, practical structure with clear boundaries, predictable behavior, and implementation-ready clarity.

## 18. Pre-Review Weakness Check

### 1. Strengths

- The scope is well-defined through goals, non-goals, and explicit constraints.
- Core behavior is clearly documented with actors, workflows, invariants, and state models.
- Correctness concerns are addressed early, including concurrency, capacity integrity, and waitlist consistency.
- Access boundaries are clearly separated between host and invitee responsibilities.
- Implementation planning is practical and phased from data model to testing.

### 2. Weaknesses

- Some assumptions remain unresolved but influence key behaviors (for example, waitlist ordering policy details and unlimited-capacity interpretation).
- Event state semantics can still be interpreted in multiple ways, especially around the distinction between CLOSED, CANCELLED, and STARTED (LOCKED).
- Token lifecycle boundaries are only partially defined; expiry and revocation expectations remain unclear.
- Validation and failure handling are identified, but expected error outcomes are not consistently specified from user-facing and host-facing perspectives.

### 3. Open Questions

- Are repeated RSVP changes allowed without limit before event start?
- If event capacity is omitted, is attendance always treated as unlimited?
- Should MAYBE ever affect waitlist ordering or promotion eligibility?
- How should simultaneous availability of multiple spots be handled in promotion order?
- Is invitee identity strictly token-and-email based, or should account identity be supported later?
- Can one email receive multiple invitations for the same event, and if so, how is conflict resolved?

### 4. Overall Assessment

The design draft is strong in structure, core logic, and correctness awareness, and it provides a solid basis for implementation.
Its main quality gap is not missing functionality, but unresolved policy details that could cause inconsistent implementation decisions if not clarified before development begins.
