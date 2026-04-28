package com.xperience.hero.controller.dto;

import java.util.List;

public class InvitationCreateRequest {

    private List<String> emails;

    public List<String> getEmails() {
        return emails;
    }

    public void setEmails(List<String> emails) {
        this.emails = emails;
    }
}
