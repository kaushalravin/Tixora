package com.kaushal.tixora.controllers;


import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.dtos.CreateEventRequestDto;
import com.kaushal.tixora.domain.dtos.CreateEventResponseDto;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.mappers.EventMapper;
import com.kaushal.tixora.services.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}
