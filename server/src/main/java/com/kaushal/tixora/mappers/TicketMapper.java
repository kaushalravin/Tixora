package com.kaushal.tixora.mappers;

import com.kaushal.tixora.domain.dtos.GetTicketResponseDto;
import com.kaushal.tixora.domain.dtos.ListTicketResponseDto;
import com.kaushal.tixora.domain.dtos.ListTicketTicketTypeDtoResponse;
import com.kaushal.tixora.domain.entities.Ticket;
import com.kaushal.tixora.domain.entities.TicketType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring" ,unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TicketMapper {
    ListTicketTicketTypeDtoResponse listTicketTicketTypeDtoResponse(TicketType ticketType);
    ListTicketResponseDto toListTicketResponseDto(Ticket ticket);

    @Mapping(target="price", source="ticket.ticketType.price")
    @Mapping(target="description", source="ticket.ticketType.description")
    @Mapping(target="eventName", source="ticket.ticketType.event.name")
    @Mapping(target="eventVenue", source="ticket.ticketType.event.venue")
    @Mapping(target="eventStart", source="ticket.ticketType.event.start")
    @Mapping(target="eventEnd", source="ticket.ticketType.event.end")
    GetTicketResponseDto toGetTicketResponseDto(Ticket ticket);
}
