export type EventStatus = "OPEN" | "CLOSED" | "CANCELLED" | "STARTED";

export type RsvpDecision = "YES" | "NO" | "MAYBE";

export type RsvpStatus = "YES_CONFIRMED" | "YES_WAITLISTED" | "NO" | "MAYBE";

export interface EventPayload {
  title: string;
  description: string;
  dateTime: string;
  location: string;
  hostEmail: string;
  capacity?: number;
}

export interface EventResponse {
  id: number;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  hostEmail: string;
  capacity: number | null;
  status: EventStatus;
}

export interface InvitationResponse {
  id: number;
  eventId: number;
  email: string;
  token: string;
}

export interface RsvpResponse {
  id: number;
  eventId: number;
  invitationId: number;
  status: RsvpStatus;
}

export interface RsvpSnapshot {
  token: string;
  eventId: number;
  invitationId: number;
  status: RsvpStatus;
  updatedAt: string;
}
