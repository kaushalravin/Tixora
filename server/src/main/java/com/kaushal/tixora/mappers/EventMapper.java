package com.kaushal.tixora.mappers;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.CreateTicketTypeRequest;
import com.kaushal.tixora.domain.dtos.CreateEventRequestDto;
import com.kaushal.tixora.domain.dtos.CreateEventResponseDto;
import com.kaushal.tixora.domain.dtos.CreateTicketTypeRequestDto;
import com.kaushal.tixora.domain.entities.Event;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring" ,unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EventMapper {

    CreateTicketTypeRequest fromDto(CreateTicketTypeRequestDto createTicketTypeRequestDto);
    CreateEventRequest fromDto(CreateEventRequestDto createEventRequestDto);
    CreateEventResponseDto toDto(Event event);
}
