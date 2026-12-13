package com.kaushal.tixora.services.Impl;

import com.kaushal.tixora.domain.entities.*;
import com.kaushal.tixora.exceptions.QrCodeNotFoundException;
import com.kaushal.tixora.exceptions.TicketTypeNotFoundException;
import com.kaushal.tixora.repositories.QrCodeRepository;
import com.kaushal.tixora.repositories.TicketRepository;
import com.kaushal.tixora.repositories.TicketValidationRepository;
import com.kaushal.tixora.services.TicketValidationService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketValidationServiceImpl implements TicketValidationService {

    private final QrCodeRepository qrCodeRepository;
    private final TicketValidationRepository ticketValidationRepository;
    private final TicketRepository ticketRepository;

    @Override
    public TicketValidation validateByQrCode(UUID qrCodeid) {
        QrCode qrCode=qrCodeRepository.findByIdAndStatus(qrCodeid, QrCodeStatusEnum.ACTIVE)
                .orElseThrow(()->new QrCodeNotFoundException(
                        String.format("QR code with ID %s is not found",qrCodeid)
                ));

        Ticket ticket=qrCode.getTicket();

        return validateTicket(ticket);


    }

    private TicketValidation validateTicket(Ticket ticket) {
        TicketValidation ticketValidation= new TicketValidation();
        ticketValidation.setTicket(ticket);
        ticketValidation.setMethod(TicketValidationMethodEnum.QR_SCAN);

        TicketValidationStatusEnum ticketValidationStatus= ticket.getValidations().stream()
                .filter(v->TicketValidationStatusEnum.VALID.equals(v.getStatus()))
                .findFirst()
                .map(v->TicketValidationStatusEnum.INVALID)
                .orElse(TicketValidationStatusEnum.VALID);

        ticketValidation.setStatus(ticketValidationStatus);
        return ticketValidationRepository.save(ticketValidation);
    }

    @Override
    public TicketValidation validateManually(UUID ticketId) {
        Ticket ticket=ticketRepository.findById(ticketId)
                .orElseThrow(()-> new TicketTypeNotFoundException());
        return validateTicket(ticket);
    }
}
