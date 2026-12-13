package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.entities.TicketValidation;

import java.util.UUID;

public interface TicketValidationService {
    TicketValidation validateByQrCode(UUID qrCodeid);
    TicketValidation validateManually(UUID ticketId);
}
