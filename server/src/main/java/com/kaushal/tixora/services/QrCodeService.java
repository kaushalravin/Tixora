package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.entities.QrCode;
import com.kaushal.tixora.domain.entities.Ticket;

import java.util.UUID;

public interface QrCodeService {
    QrCode generateQrCode(Ticket ticket);
    byte[] getQrCodeImageForUserAndTicket(UUID userId, UUID ticketId);
}
