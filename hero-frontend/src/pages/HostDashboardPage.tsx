import { FormEvent, useMemo, useState } from "react";

import { eventRsvpApi } from "../services/eventRsvpApi";
import {
  getEvent,
  getRsvpSnapshotsByEvent,
  saveEvent,
} from "../services/localStore";
import type { EventResponse, InvitationResponse } from "../types";

interface HostDashboardPageProps {
  initialEventId: number | null;
}

function parseEmails(input: string): string[] {
  return input
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function HostDashboardPage({ initialEventId }: HostDashboardPageProps) {
  const [eventIdInput, setEventIdInput] = useState(
    initialEventId ? String(initialEventId) : "",
  );
  const [event, setEvent] = useState<EventResponse | null>(
    initialEventId ? getEvent(initialEventId) : null,
  );
  const [emailsInput, setEmailsInput] = useState("");
  const [createdInvitations, setCreatedInvitations] = useState<
    InvitationResponse[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmittingInvites, setIsSubmittingInvites] = useState(false);
  const [isUpdatingEvent, setIsUpdatingEvent] = useState(false);

  const snapshots = useMemo(() => {
    if (!event) {
      return [];
    }
    return getRsvpSnapshotsByEvent(event.id);
  }, [event]);

  const counters = useMemo(() => {
    return snapshots.reduce(
      (acc, item) => {
        if (item.status === "YES_CONFIRMED") acc.confirmed += 1;
        if (item.status === "YES_WAITLISTED") acc.waitlisted += 1;
        if (item.status === "NO") acc.no += 1;
        if (item.status === "MAYBE") acc.maybe += 1;
        return acc;
      },
      { confirmed: 0, waitlisted: 0, no: 0, maybe: 0 },
    );
  }, [snapshots]);

  const loadEventFromLocal = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const id = Number(eventIdInput);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Event ID must be a positive integer.");
      return;
    }

    const loaded = getEvent(id);
    if (!loaded) {
      setEvent(null);
      setError(
        "Event not found in local dashboard cache. Create event first or use this browser session.",
      );
      return;
    }

    setEvent(loaded);
  };

  const createInvitations = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!event) {
      setError("Load an event first.");
      return;
    }

    const emails = parseEmails(emailsInput);
    if (emails.length === 0) {
      setError("Enter at least one email.");
      return;
    }

    try {
      setIsSubmittingInvites(true);
      const invitations = await eventRsvpApi.createInvitations(
        event.id,
        emails,
      );
      setCreatedInvitations((current) => [...invitations, ...current]);
      setEmailsInput("");
    } catch (apiError) {
      setError(
        apiError instanceof Error
          ? apiError.message
          : "Failed to create invitations.",
      );
    } finally {
      setIsSubmittingInvites(false);
    }
  };

  const updateEventStatus = async (action: "close" | "cancel") => {
    if (!event) {
      setError("Load an event first.");
      return;
    }

    setError(null);

    try {
      setIsUpdatingEvent(true);
      const updated =
        action === "close"
          ? await eventRsvpApi.closeEvent(event.id)
          : await eventRsvpApi.cancelEvent(event.id);
      setEvent(updated);
      saveEvent(updated);
    } catch (apiError) {
      setError(
        apiError instanceof Error
          ? apiError.message
          : "Failed to update event.",
      );
    } finally {
      setIsUpdatingEvent(false);
    }
  };

  return (
    <section className="panel">
      <h2>Host Dashboard</h2>
      <p className="muted">
        Manage invitations and event status. RSVP counts/waitlist are based on
        known invitee actions in this browser.
      </p>

      <form className="inline-form" onSubmit={loadEventFromLocal}>
        <label>
          Event ID
          <input
            type="number"
            min={1}
            value={eventIdInput}
            onChange={(e) => setEventIdInput(e.target.value)}
            placeholder="e.g. 12"
          />
        </label>
        <button type="submit">Load event</button>
      </form>

      {event && (
        <div className="result-block">
          <h3>Event Details</h3>
          <p>
            <strong>{event.title}</strong> ({event.status})
          </p>
          <p>
            {new Date(event.dateTime).toLocaleString()} at {event.location}
          </p>
          <p>Host: {event.hostEmail}</p>
          <p>Capacity: {event.capacity ?? "Unlimited"}</p>

          <div className="button-row">
            <button
              onClick={() => updateEventStatus("close")}
              disabled={isUpdatingEvent || event.status !== "OPEN"}
            >
              Close event
            </button>
            <button
              onClick={() => updateEventStatus("cancel")}
              disabled={isUpdatingEvent || event.status === "CANCELLED"}
            >
              Cancel event
            </button>
          </div>
        </div>
      )}

      <form className="form-grid" onSubmit={createInvitations}>
        <label>
          Invite emails (comma or newline separated)
          <textarea
            rows={4}
            value={emailsInput}
            onChange={(e) => setEmailsInput(e.target.value)}
            placeholder="a@example.com, b@example.com"
          />
        </label>
        <button type="submit" disabled={isSubmittingInvites || !event}>
          {isSubmittingInvites ? "Sending..." : "Create invitations"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="result-block">
        <h3>RSVP Summary</h3>
        <div className="summary-grid">
          <p>Confirmed: {counters.confirmed}</p>
          <p>Waitlisted: {counters.waitlisted}</p>
          <p>Maybe: {counters.maybe}</p>
          <p>No: {counters.no}</p>
        </div>
      </div>

      <div className="result-block">
        <h3>Latest Invitations</h3>
        {createdInvitations.length === 0 ? (
          <p className="muted">No invitations created yet.</p>
        ) : (
          <ul className="list">
            {createdInvitations.map((invitation) => (
              <li key={invitation.id}>
                <span>{invitation.email}</span>
                <a href={`/rsvp/${invitation.token}`}>Open RSVP link</a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="result-block">
        <h3>Waitlist (known responses)</h3>
        {snapshots.filter((item) => item.status === "YES_WAITLISTED").length ===
        0 ? (
          <p className="muted">No known waitlisted responses yet.</p>
        ) : (
          <ul className="list">
            {snapshots
              .filter((item) => item.status === "YES_WAITLISTED")
              .map((item) => (
                <li key={item.token}>
                  <span>Invitation #{item.invitationId}</span>
                  <span>{new Date(item.updatedAt).toLocaleString()}</span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </section>
  );
}
