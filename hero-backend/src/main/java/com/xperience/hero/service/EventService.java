package com.xperience.hero.service;

import com.xperience.hero.domain.Event;
import com.xperience.hero.domain.EventStatus;
import com.xperience.hero.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional
    public Event createEvent(Event event) {
        event.setId(null);
        if (event.getStatus() == null) {
            event.setStatus(EventStatus.OPEN);
        }
        return eventRepository.save(event);
    }

    @Transactional
    public Event closeEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new IllegalArgumentException("Event not found: " + eventId));

        event.setStatus(EventStatus.CLOSED);
        return eventRepository.save(event);
    }

    @Transactional
    public Event cancelEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new IllegalArgumentException("Event not found: " + eventId));

        event.setStatus(EventStatus.CANCELLED);
        return eventRepository.save(event);
    }
}
