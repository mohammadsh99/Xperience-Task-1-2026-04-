import { FormEvent, useState } from "react";

import { eventRsvpApi } from "../services/eventRsvpApi";
import { saveEvent } from "../services/localStore";
import type { EventResponse } from "../types";

interface HostCreateEventPageProps {
  onEventCreated: (event: EventResponse) => void;
}

interface EventFormState {
  title: string;
  description: string;
  dateTime: string;
  location: string;
  hostEmail: string;
  capacity: string;
}

const initialState: EventFormState = {
  title: "",
  description: "",
  dateTime: "",
  location: "",
  hostEmail: "",
  capacity: "",
};

export function HostCreateEventPage({
  onEventCreated,
}: HostCreateEventPageProps) {
  const [form, setForm] = useState<EventFormState>(initialState);
  const [createdEvent, setCreatedEvent] = useState<EventResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (
      !form.title ||
      !form.dateTime ||
      !form.location ||
      !form.hostEmail ||
      !form.description
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const parsedCapacity =
      form.capacity.trim() === "" ? undefined : Number(form.capacity);
    if (
      parsedCapacity !== undefined &&
      (!Number.isInteger(parsedCapacity) || parsedCapacity < 1)
    ) {
      setError("Capacity must be a positive integer.");
      return;
    }

    try {
      setIsSubmitting(true);
      const event = await eventRsvpApi.createEvent({
        title: form.title.trim(),
        description: form.description.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        location: form.location.trim(),
        hostEmail: form.hostEmail.trim(),
        capacity: parsedCapacity,
      });
      setCreatedEvent(event);
      saveEvent(event);
      onEventCreated(event);
    } catch (apiError) {
      setError(
        apiError instanceof Error
          ? apiError.message
          : "Failed to create event.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h2>Create Event</h2>
      <p className="muted">
        Host creates an event and then manages it from the dashboard.
      </p>

      <form className="form-grid" onSubmit={submit}>
        <label>
          Title
          <input
            value={form.title}
            onChange={(e) =>
              setForm((current) => ({ ...current, title: e.target.value }))
            }
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm((current) => ({
                ...current,
                description: e.target.value,
              }))
            }
            required
            rows={3}
          />
        </label>

        <label>
          Date and time
          <input
            type="datetime-local"
            value={form.dateTime}
            onChange={(e) =>
              setForm((current) => ({ ...current, dateTime: e.target.value }))
            }
            required
          />
        </label>

        <label>
          Location
          <input
            value={form.location}
            onChange={(e) =>
              setForm((current) => ({ ...current, location: e.target.value }))
            }
            required
          />
        </label>

        <label>
          Host email
          <input
            type="email"
            value={form.hostEmail}
            onChange={(e) =>
              setForm((current) => ({ ...current, hostEmail: e.target.value }))
            }
            required
          />
        </label>

        <label>
          Capacity (optional)
          <input
            type="number"
            min={1}
            value={form.capacity}
            onChange={(e) =>
              setForm((current) => ({ ...current, capacity: e.target.value }))
            }
          />
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create event"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {createdEvent && (
        <div className="result-block">
          <h3>Event created</h3>
          <p>
            ID: <strong>{createdEvent.id}</strong>
          </p>
          <p>Status: {createdEvent.status}</p>
          <a href={`/host/dashboard?eventId=${createdEvent.id}`}>
            Go to dashboard
          </a>
        </div>
      )}
    </section>
  );
}
