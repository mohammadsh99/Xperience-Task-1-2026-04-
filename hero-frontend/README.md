# Hero Frontend

Frontend for Event RSVP Manager built with React, TypeScript, and Vite.

## Pages

- / : Host create event page
- /host/dashboard : Host dashboard (event status actions, invitations, RSVP snapshot view)
- /rsvp/{token} : Invitee RSVP submit/update page

## Scripts

- npm run dev : start local dev server
- npm run build : type-check and create production build
- npm run preview : preview built assets

## Configuration

Set API URL in a local env file:

VITE_API_BASE_URL=http://localhost:8280

If missing, the app falls back to http://localhost:8080.
