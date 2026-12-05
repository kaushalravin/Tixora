package com.kaushal.tixora.controllers;


import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.UpdateEventRequest;
import com.kaushal.tixora.domain.dtos.*;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.mappers.EventMapper;
import com.kaushal.tixora.services.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final EventMapper eventMapper;

    @PostMapping
    public ResponseEntity<CreateEventResponseDto> createEvent(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateEventRequestDto createEventRequestDto
            ){

        UUID organizerId= UUID.fromString(jwt.getSubject());
        CreateEventRequest createEventRequest =eventMapper.fromDto(createEventRequestDto);
        Event event=eventService.createEventForOrganizer(organizerId,createEventRequest);
        CreateEventResponseDto createEventResponseDto=eventMapper.toDto(event);
        return new ResponseEntity<>(createEventResponseDto,HttpStatus.CREATED);

    }

    @GetMapping
    public ResponseEntity<Page<ListEventResponseDto>> listEvent(
            @AuthenticationPrincipal Jwt jwt,
            Pageable pageable
    ){
        UUID organizerId=UUID.fromString(jwt.getSubject());
        Page<Event> eventPage=eventService.listEventsForOrganizer(organizerId,pageable);
        return ResponseEntity.ok(
                eventPage.map(eventMapper::toListEventResponseDto)
        );
    }

    @GetMapping(path="/{eventId}")
    public ResponseEntity<GetEventResponseDto> getEvent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID eventId
    ){
        UUID organizerId=UUID.fromString(jwt.getSubject());
        Optional<Event> optionalEvent=eventService.getEventByIdForOrganizer(eventId,organizerId);
        return optionalEvent.map(eventMapper::toGetEventResponseDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping(path="/{eventId}")
    public ResponseEntity<UpdateEventResponseDto> UpdateEvent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID eventId,
            @Valid @RequestBody UpdateEventRequestDto updateEventRequestDto
    ){

        UUID organizerId= UUID.fromString(jwt.getSubject());
        UpdateEventRequest updateEventRequest =eventMapper.fromDto(updateEventRequestDto);
        Event event=eventService.updateEventForOrganizer(organizerId,eventId,updateEventRequest);
        UpdateEventResponseDto updateEventResponseDto=eventMapper.toUpdateEventResponseDto(event);
        return new ResponseEntity<>(updateEventResponseDto,HttpStatus.OK);

    }

    @DeleteMapping(path="/{eventId}")
    public ResponseEntity<Void> deleteEvent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID eventId
    ){
        UUID organizerId=UUID.fromString(jwt.getSubject());
        eventService.deleteEventForOrganizer(organizerId,eventId);
        return ResponseEntity.noContent().build();
    }




}
