package com.kaushal.tixora.repositories;

import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.domain.entities.EventStatusEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    Page<Event> findByOrganizer_Id(UUID organizerId, Pageable pageable);
    Optional<Event> findByIdAndOrganizer_Id(UUID eventId,UUID organizerId);
    Page<Event> findByStatus(EventStatusEnum status,Pageable pageable);

    @Query("""
    SELECT e FROM Event e
    WHERE e.status = :status
    AND (
        LOWER(e.name) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
        OR LOWER(e.venue) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
    )
""")
    Page<Event> searchPublishedEvents(
            @Param("status") EventStatusEnum status,
            @Param("searchTerm") String searchTerm,
            Pageable pageable
    );

    Optional<Event> findByIdAndStatus(UUID id,EventStatusEnum status);
}
