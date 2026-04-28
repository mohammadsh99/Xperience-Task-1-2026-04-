import { useMemo, useState } from "react";

import { eventRsvpApi } from "../services/eventRsvpApi";
import { saveRsvpSnapshot } from "../services/localStore";
import type { RsvpDecision, RsvpResponse } from "../types";

interface InviteeRsvpPageProps {
  token: string;
}

export function InviteeRsvpPage({ token }: InviteeRsvpPageProps) {
  const [decision, setDecision] = useState<RsvpDecision>("MAYBE");
  const [result, setResult] = useState<RsvpResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shortToken = useMemo(
    () => `${token.slice(0, 8)}...${token.slice(-6)}`,
    [token],
  );

  const runAction = async (mode: "submit" | "update") => {
    setError(null);

    try {
      setIsSubmitting(true);
      const response =
        mode === "submit"
          ? await eventRsvpApi.submitRsvp(token, decision)
          : await eventRsvpApi.updateRsvp(token, decision);

      setResult(response);
      saveRsvpSnapshot({
        token,
        eventId: response.eventId,
        invitationId: response.invitationId,
        status: response.status,
        updatedAt: new Date().toISOString(),
      });
    } catch (apiError) {
      setError(
        apiError instanceof Error ? apiError.message : "Failed to submit RSVP.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h2>Invitee RSVP</h2>
      <p className="muted">Token: {shortToken}</p>

      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          void runAction("submit");
        }}
      >
        <label>
          Select response
          <select
            value={decision}
            onChange={(e) => setDecision(e.target.value as RsvpDecision)}
          >
            <option value="YES">Yes</option>
            <option value="MAYBE">Maybe</option>
            <option value="NO">No</option>
          </select>
        </label>

        <div className="button-row">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Submit RSVP"}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void runAction("update")}
          >
            Update RSVP
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result-block">
          <h3>Current RSVP</h3>
          <p>
            Status: <strong>{result.status}</strong>
          </p>
          <p>Event ID: {result.eventId}</p>
          <p>Invitation ID: {result.invitationId}</p>
        </div>
      )}
    </section>
  );
}
