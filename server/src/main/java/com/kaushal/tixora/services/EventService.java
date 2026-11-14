package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.entities.Event;

import java.util.UUID;

public interface EventService {
    Event createEvent(UUID organizerId, CreateEventRequest event);
}
