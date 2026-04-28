package com.xperience.hero.controller.dto;

import com.xperience.hero.domain.RSVP;
import com.xperience.hero.domain.RSVPStatus;

public class RsvpResponse {

    private Long id;
    private Long eventId;
    private Long invitationId;
    private RSVPStatus status;

    public static RsvpResponse from(RSVP rsvp) {
        RsvpResponse response = new RsvpResponse();
        response.setId(rsvp.getId());
        response.setEventId(rsvp.getEvent().getId());
        response.setInvitationId(rsvp.getInvitation().getId());
        response.setStatus(rsvp.getStatus());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public Long getInvitationId() {
        return invitationId;
    }

    public void setInvitationId(Long invitationId) {
        this.invitationId = invitationId;
    }

    public RSVPStatus getStatus() {
        return status;
    }

    public void setStatus(RSVPStatus status) {
        this.status = status;
    }
}
