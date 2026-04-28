package com.xperience.hero.controller;

import com.xperience.hero.controller.dto.InvitationCreateRequest;
import com.xperience.hero.controller.dto.InvitationResponse;
import com.xperience.hero.domain.Invitation;
import com.xperience.hero.service.InvitationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/events")
public class InvitationController {

    private final InvitationService invitationService;

    public InvitationController(InvitationService invitationService) {
        this.invitationService = invitationService;
    }

    @PostMapping("/{id}/invitations")
    public ResponseEntity<?> createInvitations(@PathVariable Long id, @RequestBody InvitationCreateRequest request) {
        if (request == null || request.getEmails() == null || request.getEmails().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "emails is required"));
        }

        try {
            List<Invitation> created = invitationService.createInvitations(id, request.getEmails());
            List<InvitationResponse> body = created.stream().map(InvitationResponse::from).toList();
            return ResponseEntity.status(HttpStatus.CREATED).body(body);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
        }
    }
}
