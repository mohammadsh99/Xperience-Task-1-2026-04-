import type { EventResponse, RsvpSnapshot } from '../types'

const EVENTS_KEY = 'hero.events'
const RSVP_KEY = 'hero.rsvpSnapshots'

function readJson<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) {
    return fallback
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function saveEvent(event: EventResponse) {
  const events = readJson<Record<string, EventResponse>>(EVENTS_KEY, {})
  events[String(event.id)] = event
  writeJson(EVENTS_KEY, events)
}

export function getEvent(eventId: number): EventResponse | null {
  const events = readJson<Record<string, EventResponse>>(EVENTS_KEY, {})
  return events[String(eventId)] ?? null
}

export function saveRsvpSnapshot(snapshot: RsvpSnapshot) {
  const snapshots = readJson<Record<string, RsvpSnapshot>>(RSVP_KEY, {})
  snapshots[snapshot.token] = snapshot
  writeJson(RSVP_KEY, snapshots)
}

export function getRsvpSnapshotsByEvent(eventId: number): RsvpSnapshot[] {
  const snapshots = readJson<Record<string, RsvpSnapshot>>(RSVP_KEY, {})
  return Object.values(snapshots).filter((item) => item.eventId === eventId)
}
