package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.entities.Event;
import org.springframework.data.domain.Page;


import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface EventService {
    Event createEvent(UUID organizerId, CreateEventRequest event);
    Page<Event> listEvents(UUID organizerId, Pageable pageable);
    Optional<Event> getEventById(UUID eventId,UUID organizerId);
}
