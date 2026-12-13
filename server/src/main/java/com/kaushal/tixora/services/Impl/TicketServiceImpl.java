package com.kaushal.tixora.services.Impl;

import com.kaushal.tixora.domain.entities.Ticket;
import com.kaushal.tixora.repositories.TicketRepository;
import com.kaushal.tixora.services.TicketService;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor

public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;
    @Override
    public Page<Ticket> listTicketsForUser(UUID userId, Pageable pageable) {
        return ticketRepository.findByPurchaserId(userId,pageable);
    }

    @Override
    public Optional<Ticket> getTicketForUser(UUID userId, UUID ticketId) {
        return ticketRepository.findByIdAndPurchaserId(ticketId,userId);
    }
}
