package com.kaushal.tixora.controllers;


import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.dtos.CreateEventRequestDto;
import com.kaushal.tixora.domain.dtos.CreateEventResponseDto;
import com.kaushal.tixora.domain.dtos.GetEventResponseDto;
import com.kaushal.tixora.domain.dtos.ListEventResponseDto;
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
        Event event=eventService.createEvent(organizerId,createEventRequest);
        CreateEventResponseDto createEventResponseDto=eventMapper.toDto(event);
        return new ResponseEntity<>(createEventResponseDto,HttpStatus.CREATED);

    }

    @GetMapping
    public ResponseEntity<Page<ListEventResponseDto>> listEvent(
            @AuthenticationPrincipal Jwt jwt,
            Pageable pageable
    ){
        UUID organizerId=UUID.fromString(jwt.getSubject());
        Page<Event> eventPage=eventService.listEvents(organizerId,pageable);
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
        Optional<Event> optionalEvent=eventService.getEventById(eventId,organizerId);
        return optionalEvent.map(eventMapper::toGetEventResponseDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


}
