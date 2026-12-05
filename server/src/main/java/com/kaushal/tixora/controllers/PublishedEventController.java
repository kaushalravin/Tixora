package com.kaushal.tixora.controllers;

import com.kaushal.tixora.domain.dtos.ListPublishedEventsResponseDto;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.mappers.EventMapper;
import com.kaushal.tixora.services.EventService;
import org.springframework.data.domain.Page;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path="/api/v1")
@RequiredArgsConstructor
public class PublishedEventController {

    private final EventService eventService;
    private final EventMapper eventMapper;

    @GetMapping(path="/published-events")
    ResponseEntity<Page<ListPublishedEventsResponseDto>> getPublishedEvents(
            @RequestParam(required = false) String q,
            Pageable pageable
    ){
        Page<ListPublishedEventsResponseDto> publishedEvents;

        if(q!=null &&!q.trim().isEmpty()){
            publishedEvents=eventService.searchPublishedEvents(q,pageable)
                    .map(event->eventMapper.toListPublishedEventsResponseDto(event));
        }else {
            publishedEvents = eventService.listPublishedEvents(pageable)
                    .map(event -> eventMapper.toListPublishedEventsResponseDto(event));
        }
        return new ResponseEntity<>(publishedEvents, HttpStatus.OK);
    }
}
