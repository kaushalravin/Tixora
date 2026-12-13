package com.kaushal.tixora.controllers;

import com.kaushal.tixora.domain.dtos.GetTicketResponseDto;
import com.kaushal.tixora.domain.dtos.ListTicketResponseDto;
import com.kaushal.tixora.exceptions.EventTicketException;
import com.kaushal.tixora.mappers.TicketMapper;
import com.kaushal.tixora.services.QrCodeService;
import com.kaushal.tixora.services.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping(path="/api/v1/tickets")
public class TicketController {

    private final TicketService ticketService;
    private final QrCodeService qrCodeService;
    private final TicketMapper ticketMapper;

    @GetMapping
    public ResponseEntity<Page<ListTicketResponseDto>> listTickets(
            @AuthenticationPrincipal Jwt jwt,
            Pageable pageable
    ){
        UUID userId=UUID.fromString(jwt.getSubject());
        Page<ListTicketResponseDto> ticketList =ticketService.listTicketsForUser(userId, pageable)
                .map(ticket ->ticketMapper.toListTicketResponseDto(ticket));

        return new ResponseEntity<>(ticketList, HttpStatus.OK);
    }

    @GetMapping(path="/{ticketId}")
    public ResponseEntity<GetTicketResponseDto> getTicket(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID ticketId
    ){
        UUID userId=UUID.fromString(jwt.getSubject());
        return ticketService.getTicketForUser(userId,ticketId)
                .map(ticket -> ticketMapper.toGetTicketResponseDto(ticket))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping(path="/{ticketId}/qr-codes")
    public ResponseEntity<byte[]> getTicketQrCode(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID ticketId
    ){
        UUID userId=UUID.fromString(jwt.getSubject());
        byte[] qrCodeImage=qrCodeService.getQrCodeImageForUserAndTicket(
                userId,
                ticketId
        );

        HttpHeaders headers= new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_PNG);
        headers.setContentLength(qrCodeImage.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(qrCodeImage);
    }
}
