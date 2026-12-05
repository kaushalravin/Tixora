package com.kaushal.tixora.repositories;

import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.domain.entities.EventStatusEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    Page<Event> findByOrganizer_Id(UUID organizerId, Pageable pageable);
    Optional<Event> findByIdAndOrganizer_Id(UUID eventId,UUID organizerId);
    Page<Event> findByStatus(EventStatusEnum status,Pageable pageable);
}
