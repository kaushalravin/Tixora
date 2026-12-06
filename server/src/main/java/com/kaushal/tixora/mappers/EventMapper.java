package com.kaushal.tixora.mappers;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.CreateTicketTypeRequest;
import com.kaushal.tixora.domain.UpdateEventRequest;
import com.kaushal.tixora.domain.UpdateTicketTypeRequest;
import com.kaushal.tixora.domain.dtos.*;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.domain.entities.TicketType;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring" ,unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EventMapper {

    CreateTicketTypeRequest fromDto(CreateTicketTypeRequestDto createTicketTypeRequestDto);
    CreateEventRequest fromDto(CreateEventRequestDto createEventRequestDto);
    CreateEventResponseDto toDto(Event event);
    ListTicketTypeResponseDto toDto(TicketType ticketType);
    ListEventResponseDto toListEventResponseDto(Event event);
    GetEventResponseDto toGetEventResponseDto(Event event);
    GetTicketTypeResponseDto toGetTicketTypeResponseDto(TicketType ticketType);
    UpdateTicketTypeRequest fromDto(UpdateTicketTypeRequestDto dto);
    UpdateEventRequest fromDto(UpdateEventRequestDto dto);
    UpdateTicketTypeResponseDto toUpdateTicketTypeResponseDto(TicketType ticketType);
    UpdateEventResponseDto toUpdateEventResponseDto(Event event);
    ListPublishedEventsResponseDto toListPublishedEventsResponseDto(Event event);
    GetPublishedEventResponseDto toGetPublishedEventResponseDto(Event event);
    GetPublishedTicketTypeResponseDto toGetPublishedTicketTypeResponseDto(TicketType ticketType);
}
