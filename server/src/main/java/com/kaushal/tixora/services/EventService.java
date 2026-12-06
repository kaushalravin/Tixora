package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.UpdateEventRequest;
import com.kaushal.tixora.domain.entities.Event;
import org.springframework.data.domain.Page;


import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface EventService {
    Event createEventForOrganizer(UUID organizerId, CreateEventRequest event);
    Page<Event> listEventsForOrganizer(UUID organizerId, Pageable pageable);
    Optional<Event> getEventByIdForOrganizer(UUID eventId,UUID organizerId);
    Event updateEventForOrganizer(UUID organizerId, UUID id, UpdateEventRequest event);
    void deleteEventForOrganizer(UUID organizerId,UUID id);
    Page<Event> listPublishedEvents(Pageable pageable);
    Page<Event> searchPublishedEvents(String searchTerm, Pageable pageable);
    Optional<Event> getPublishedEventById(UUID id);
}
