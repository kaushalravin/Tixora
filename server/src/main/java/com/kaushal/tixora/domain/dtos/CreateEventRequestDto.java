package com.kaushal.tixora.domain.dtos;

import com.kaushal.tixora.domain.CreateTicketTypeRequest;
import com.kaushal.tixora.domain.entities.EventStatusEnum;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateEventRequestDto {

    @NotBlank(message = "Event name cannot be blank")
    private String name;

    private LocalDateTime start;
    private LocalDateTime end;

    @NotBlank(message = "venue information is required")
    private String venue;

    private LocalDateTime salesStart;
    private LocalDateTime salesEnd;

    @NotNull(message = "event status must be provided")
    private EventStatusEnum status;

    @NotEmpty(message = "There must be atleast 1 ticket type")
    @Valid
    private List<CreateTicketTypeRequest> ticketTypes=new ArrayList<>();
}

