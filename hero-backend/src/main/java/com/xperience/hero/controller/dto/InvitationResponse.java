package com.xperience.hero.controller.dto;

import com.xperience.hero.domain.Invitation;

public class InvitationResponse {

    private Long id;
    private Long eventId;
    private String email;
    private String token;

    public static InvitationResponse from(Invitation invitation) {
        InvitationResponse response = new InvitationResponse();
        response.setId(invitation.getId());
        response.setEventId(invitation.getEvent().getId());
        response.setEmail(invitation.getEmail());
        response.setToken(invitation.getToken());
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
