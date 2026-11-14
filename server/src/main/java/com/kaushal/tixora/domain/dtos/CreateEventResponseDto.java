package com.kaushal.tixora.domain.dtos;

import com.kaushal.tixora.domain.entities.EventStatusEnum;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class CreateEventResponseDto {
    private UUID id;
    private String name;
    private LocalDateTime start;
    private LocalDateTime end;
    private String venue;
    private LocalDateTime salesStart;
    private LocalDateTime salesEnd;
    private EventStatusEnum status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CreateTicketTypeResponseDto> ticketTypes
}
