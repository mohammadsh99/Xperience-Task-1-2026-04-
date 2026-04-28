package com.xperience.hero.service;

import com.xperience.hero.domain.Event;
import com.xperience.hero.domain.EventStatus;
import com.xperience.hero.domain.Invitation;
import com.xperience.hero.domain.RSVP;
import com.xperience.hero.domain.RSVPStatus;
import com.xperience.hero.repository.EventRepository;
import com.xperience.hero.repository.InvitationRepository;
import com.xperience.hero.repository.RSVPRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RSVPService {

    private final EventRepository eventRepository;
    private final InvitationRepository invitationRepository;
    private final RSVPRepository rsvpRepository;

    public RSVPService(
        EventRepository eventRepository,
        InvitationRepository invitationRepository,
        RSVPRepository rsvpRepository
    ) {
        this.eventRepository = eventRepository;
        this.invitationRepository = invitationRepository;
        this.rsvpRepository = rsvpRepository;
    }

    @Transactional
    public RSVP submitRsvp(String token, RSVPStatus requestedStatus) {
        Invitation invitation = invitationRepository.findByToken(token)
            .orElseThrow(() -> new IllegalArgumentException("Invitation not found for token"));

        if (rsvpRepository.findByInvitation(invitation).isPresent()) {
            throw new IllegalStateException("RSVP already exists for invitation");
        }

        Event event = lockAndValidateEventForRsvp(invitation.getEvent().getId());
        RSVPStatus resolvedStatus = resolveStatusForSubmission(event, requestedStatus);

        RSVP rsvp = new RSVP();
        rsvp.setEvent(event);
        rsvp.setInvitation(invitation);
        rsvp.setStatus(resolvedStatus);

        return rsvpRepository.save(rsvp);
    }

    @Transactional
    public RSVP updateRsvp(String token, RSVPStatus requestedStatus) {
        Invitation invitation = invitationRepository.findByToken(token)
            .orElseThrow(() -> new IllegalArgumentException("Invitation not found for token"));

        RSVP rsvp = rsvpRepository.findByInvitation(invitation)
            .orElseThrow(() -> new IllegalArgumentException("RSVP not found for invitation"));

        Event event = lockAndValidateEventForRsvp(rsvp.getEvent().getId());
        RSVPStatus previousStatus = rsvp.getStatus();
        RSVPStatus resolvedStatus = resolveStatusForSubmission(event, requestedStatus);

        rsvp.setStatus(resolvedStatus);
        RSVP saved = rsvpRepository.save(rsvp);

        if (previousStatus == RSVPStatus.YES_CONFIRMED && resolvedStatus == RSVPStatus.NO) {
            promoteNextWaitlisted(event.getId());
        }

        return saved;
    }

    private Event lockAndValidateEventForRsvp(Long eventId) {
        Event event = eventRepository.findByIdForUpdate(eventId)
            .orElseThrow(() -> new IllegalArgumentException("Event not found: " + eventId));

        if (event.getStatus() == EventStatus.CLOSED
            || event.getStatus() == EventStatus.CANCELLED
            || event.getStatus() == EventStatus.STARTED) {
            throw new IllegalStateException("RSVP is not allowed for event in status: " + event.getStatus());
        }

        if (!event.getDateTime().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("RSVP is locked after event start time");
        }

        return event;
    }

    private RSVPStatus resolveStatusForSubmission(Event event, RSVPStatus requestedStatus) {
        if (requestedStatus == RSVPStatus.NO) {
            return RSVPStatus.NO;
        }

        if (requestedStatus == RSVPStatus.MAYBE) {
            return RSVPStatus.MAYBE;
        }

        if (requestedStatus != RSVPStatus.YES_CONFIRMED && requestedStatus != RSVPStatus.YES_WAITLISTED) {
            throw new IllegalArgumentException("Unsupported RSVP status: " + requestedStatus);
        }

        if (event.getCapacity() == null) {
            return RSVPStatus.YES_CONFIRMED;
        }

        long confirmedCount = rsvpRepository.countConfirmedByEventId(event.getId());
        if (confirmedCount < event.getCapacity()) {
            return RSVPStatus.YES_CONFIRMED;
        }

        return RSVPStatus.YES_WAITLISTED;
    }

    private void promoteNextWaitlisted(Long eventId) {
        List<RSVP> waitlisted = rsvpRepository.findWaitlistedByEventIdOrderByIdAsc(eventId);
        if (waitlisted.isEmpty()) {
            return;
        }

        RSVP next = waitlisted.get(0);
        next.setStatus(RSVPStatus.YES_CONFIRMED);
        rsvpRepository.save(next);
    }
}
