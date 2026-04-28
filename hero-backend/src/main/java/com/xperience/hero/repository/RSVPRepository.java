package com.xperience.hero.repository;

import com.xperience.hero.domain.Invitation;
import com.xperience.hero.domain.RSVP;
import com.xperience.hero.domain.RSVPStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RSVPRepository extends JpaRepository<RSVP, Long> {

    Optional<RSVP> findByInvitation(Invitation invitation);

    List<RSVP> findByEventId(Long eventId);

    @Query("select count(r) from RSVP r where r.event.id = :eventId and r.status = com.xperience.hero.domain.RSVPStatus.YES_CONFIRMED")
    long countConfirmedByEventId(@Param("eventId") Long eventId);

    @Query("select r from RSVP r where r.event.id = :eventId and r.status = com.xperience.hero.domain.RSVPStatus.YES_WAITLISTED order by r.id asc")
    List<RSVP> findWaitlistedByEventIdOrderByIdAsc(@Param("eventId") Long eventId);
}
