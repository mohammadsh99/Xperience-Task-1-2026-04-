import type {
  EventPayload,
  EventResponse,
  InvitationResponse,
  RsvpDecision,
  RsvpResponse,
} from '../types'

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  'http://localhost:8080'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const data = (await response.json()) as { error?: string }
      if (data.error) {
        message = data.error
      }
    } catch {
      // Ignore parsing errors and use default message.
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const eventRsvpApi = {
  createEvent(payload: EventPayload) {
    return request<EventResponse>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  closeEvent(eventId: number) {
    return request<EventResponse>(`/events/${eventId}/close`, {
      method: 'PATCH',
    })
  },

  cancelEvent(eventId: number) {
    return request<EventResponse>(`/events/${eventId}/cancel`, {
      method: 'PATCH',
    })
  },

  createInvitations(eventId: number, emails: string[]) {
    return request<InvitationResponse[]>(`/events/${eventId}/invitations`, {
      method: 'POST',
      body: JSON.stringify({ emails }),
    })
  },

  submitRsvp(token: string, status: RsvpDecision) {
    return request<RsvpResponse>(`/rsvp/${token}`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    })
  },

  updateRsvp(token: string, status: RsvpDecision) {
    return request<RsvpResponse>(`/rsvp/${token}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },
}
