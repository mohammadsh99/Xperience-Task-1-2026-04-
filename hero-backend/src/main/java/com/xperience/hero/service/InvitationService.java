package com.xperience.hero.service;

import com.xperience.hero.domain.Event;
import com.xperience.hero.domain.Invitation;
import com.xperience.hero.repository.EventRepository;
import com.xperience.hero.repository.InvitationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class InvitationService {

    private final EventRepository eventRepository;
    private final InvitationRepository invitationRepository;

    public InvitationService(EventRepository eventRepository, InvitationRepository invitationRepository) {
        this.eventRepository = eventRepository;
        this.invitationRepository = invitationRepository;
    }

    @Transactional
    public List<Invitation> createInvitations(Long eventId, List<String> emails) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new IllegalArgumentException("Event not found: " + eventId));

        List<Invitation> invitations = new ArrayList<>();
        for (String email : emails) {
            Invitation invitation = new Invitation();
            invitation.setEvent(event);
            invitation.setEmail(email);
            invitation.setToken(generateUniqueToken());
            invitations.add(invitation);
        }

        return invitationRepository.saveAll(invitations);
    }

    private String generateUniqueToken() {
        String token;
        do {
            token = UUID.randomUUID().toString();
        } while (invitationRepository.existsByToken(token));
        return token;
    }
}
