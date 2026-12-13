package com.kaushal.tixora.domain.dtos;

import com.kaushal.tixora.domain.entities.TicketStatusEnum;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GetTicketResponseDto {
    private UUID id;
    private TicketStatusEnum status;
    private String name;
    private String description;
    private Double price;
    private String eventName;
    private String eventVenue;
    private String eventStart;
    private String eventEnd;
}
