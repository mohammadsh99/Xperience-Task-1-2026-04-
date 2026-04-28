import { HostCreateEventPage } from "./pages/HostCreateEventPage";
import { HostDashboardPage } from "./pages/HostDashboardPage";
import { InviteeRsvpPage } from "./pages/InviteeRsvpPage";
import { saveEvent } from "./services/localStore";
import type { EventResponse } from "./types";
import "./App.css";

function App() {
  const path = window.location.pathname;
  const query = new URLSearchParams(window.location.search);

  const eventIdParam = query.get("eventId");
  const parsedEventId = eventIdParam ? Number(eventIdParam) : null;
  const initialEventId =
    parsedEventId && Number.isInteger(parsedEventId) && parsedEventId > 0
      ? parsedEventId
      : null;

  const isInviteePage = path.startsWith("/rsvp/");
  const inviteeToken = isInviteePage ? path.replace("/rsvp/", "") : "";

  const handleEventCreated = (event: EventResponse) => {
    saveEvent(event);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Event RSVP Manager</h1>
        <nav>
          <a href="/">Create Event</a>
          <a href="/host/dashboard">Host Dashboard</a>
        </nav>
      </header>

      <main>
        {isInviteePage ? (
          inviteeToken ? (
            <InviteeRsvpPage token={inviteeToken} />
          ) : (
            <section className="panel">
              <h2>Invitee RSVP</h2>
              <p className="error">Invalid RSVP token path.</p>
            </section>
          )
        ) : path === "/host/dashboard" ? (
          <HostDashboardPage initialEventId={initialEventId} />
        ) : (
          <HostCreateEventPage onEventCreated={handleEventCreated} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          API base URL:{" "}
          {(import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
            "http://localhost:8080"}
        </p>
      </footer>
    </div>
  );
}

export default App;
