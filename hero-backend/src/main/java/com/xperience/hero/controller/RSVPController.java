package com.xperience.hero.controller;

import com.xperience.hero.controller.dto.RsvpRequest;
import com.xperience.hero.controller.dto.RsvpResponse;
import com.xperience.hero.domain.RSVP;
import com.xperience.hero.domain.RSVPStatus;
import com.xperience.hero.service.RSVPService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/rsvp")
public class RSVPController {

    private final RSVPService rsvpService;

    public RSVPController(RSVPService rsvpService) {
        this.rsvpService = rsvpService;
    }

    @PostMapping("/{token}")
    public ResponseEntity<?> submitRsvp(@PathVariable String token, @RequestBody RsvpRequest request) {
        try {
            RSVPStatus requestedStatus = toRequestedStatus(request);
            RSVP rsvp = rsvpService.submitRsvp(token, requestedStatus);
            return ResponseEntity.status(HttpStatus.CREATED).body(RsvpResponse.from(rsvp));
        } catch (IllegalArgumentException ex) {
            return mapIllegalArgument(ex);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        }
    }

    @PatchMapping("/{token}")
    public ResponseEntity<?> updateRsvp(@PathVariable String token, @RequestBody RsvpRequest request) {
        try {
            RSVPStatus requestedStatus = toRequestedStatus(request);
            RSVP rsvp = rsvpService.updateRsvp(token, requestedStatus);
            return ResponseEntity.ok(RsvpResponse.from(rsvp));
        } catch (IllegalArgumentException ex) {
            return mapIllegalArgument(ex);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        }
    }

    private RSVPStatus toRequestedStatus(RsvpRequest request) {
        if (request == null || request.getStatus() == null || request.getStatus().isBlank()) {
            throw new IllegalArgumentException("status is required");
        }

        String normalized = request.getStatus().trim().toUpperCase(Locale.ROOT);
        return switch (normalized) {
            case "YES" -> RSVPStatus.YES_CONFIRMED;
            case "NO" -> RSVPStatus.NO;
            case "MAYBE" -> RSVPStatus.MAYBE;
            default -> throw new IllegalArgumentException("status must be one of: YES, NO, MAYBE");
        };
    }

    private ResponseEntity<Map<String, String>> mapIllegalArgument(IllegalArgumentException ex) {
        String message = ex.getMessage();
        if (message != null && message.toLowerCase(Locale.ROOT).contains("not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", message));
        }

        return ResponseEntity.badRequest().body(Map.of("error", message == null ? "Invalid request" : message));
    }
}
