package com.kaushal.tixora.services.Impl;

import com.kaushal.tixora.domain.entities.Ticket;
import com.kaushal.tixora.domain.entities.TicketStatusEnum;
import com.kaushal.tixora.domain.entities.TicketType;
import com.kaushal.tixora.domain.entities.User;
import com.kaushal.tixora.exceptions.TicketSoldOutException;
import com.kaushal.tixora.exceptions.TicketTypeNotFoundException;
import com.kaushal.tixora.exceptions.UserNotFoundException;
import com.kaushal.tixora.repositories.TicketRepository;
import com.kaushal.tixora.repositories.TicketTypeRepository;
import com.kaushal.tixora.repositories.UserRepository;
import com.kaushal.tixora.services.QrCodeService;
import com.kaushal.tixora.services.TicketTypeService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketTypeServiceImpl implements TicketTypeService {

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final QrCodeService qrCodeService;

    @Override
    @Transactional
    public Ticket purchaseTicket(UUID userId, UUID ticketTypeId) {
        User user= userRepository.findById(userId).orElseThrow(()->
            new UserNotFoundException(String.format("User with id %d is not found",userId))
        );

        TicketType ticketType= ticketTypeRepository.findByIdWithLock(ticketTypeId).orElseThrow(()->
                new TicketTypeNotFoundException(String.format("Ticket type with id %d is not found",ticketTypeId))
        );

        int purchasedTickets=ticketRepository.countByTicketTypeId(ticketType.getId());
        Integer totalAvailable=ticketType.getTotalAvailable();

        if(purchasedTickets+1>totalAvailable){
            throw new TicketSoldOutException();
        }

        Ticket ticket=new Ticket();
        ticket.setStatus(TicketStatusEnum.PUBLISHED);
        ticket.setTicketType(ticketType);
        ticket.setPurchaser(user);

        Ticket savedTicket=ticketRepository.save(ticket);
        qrCodeService.generateQrCode(savedTicket);
        
        return ticketRepository.save(savedTicket);
    }
}
