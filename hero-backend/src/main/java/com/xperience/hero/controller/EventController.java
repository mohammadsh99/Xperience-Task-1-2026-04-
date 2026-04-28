package com.xperience.hero.controller;

import com.xperience.hero.controller.dto.EventCreateRequest;
import com.xperience.hero.controller.dto.EventResponse;
import com.xperience.hero.domain.Event;
import com.xperience.hero.service.EventService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody EventCreateRequest request) {
        try {
            Event event = new Event();
            event.setTitle(request.getTitle());
            event.setDescription(request.getDescription());
            event.setDateTime(request.getDateTime());
            event.setLocation(request.getLocation());
            event.setHostEmail(request.getHostEmail());
            event.setCapacity(request.getCapacity());

            Event saved = eventService.createEvent(event);
            return ResponseEntity.status(HttpStatus.CREATED).body(EventResponse.from(saved));
        } catch (IllegalArgumentException ex) {
            return badRequest(ex.getMessage());
        }
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<?> closeEvent(@PathVariable Long id) {
        try {
            Event closed = eventService.closeEvent(id);
            return ResponseEntity.ok(EventResponse.from(closed));
        } catch (IllegalArgumentException ex) {
            return notFound(ex.getMessage());
        }
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancelEvent(@PathVariable Long id) {
        try {
            Event cancelled = eventService.cancelEvent(id);
            return ResponseEntity.ok(EventResponse.from(cancelled));
        } catch (IllegalArgumentException ex) {
            return notFound(ex.getMessage());
        }
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }

    private ResponseEntity<Map<String, String>> notFound(String message) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", message));
    }
}
