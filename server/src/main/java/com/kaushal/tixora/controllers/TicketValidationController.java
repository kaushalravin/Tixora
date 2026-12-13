package com.kaushal.tixora.controllers;

import com.kaushal.tixora.domain.dtos.TicketValidationRequestDto;
import com.kaushal.tixora.domain.dtos.TicketValidationResponseDto;
import com.kaushal.tixora.domain.entities.TicketValidation;
import com.kaushal.tixora.domain.entities.TicketValidationMethodEnum;
import com.kaushal.tixora.mappers.TicketValidationMapper;
import com.kaushal.tixora.services.TicketValidationService;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path="/api/v1/ticket-validations")
@RequiredArgsConstructor
public class TicketValidationController {

    private final TicketValidationService ticketValidationService;
    private final TicketValidationMapper ticketValidationMapper;

    @PostMapping
    public ResponseEntity<TicketValidationResponseDto> validateTicket(
            @RequestBody TicketValidationRequestDto ticketValidationRequestDto
            ){
        TicketValidationMethodEnum method=ticketValidationRequestDto.getMethod();
        TicketValidation ticketValidation;

        if(TicketValidationMethodEnum.MANUAL.equals(method)){
            ticketValidation=ticketValidationService.validateManually(ticketValidationRequestDto.getId());
        }else{
            ticketValidation=ticketValidationService.validateByQrCode(ticketValidationRequestDto.getId());
        }
        return ResponseEntity.ok(
         ticketValidationMapper.toTicketValidationResponseDto(ticketValidation)
        );
    }
}
