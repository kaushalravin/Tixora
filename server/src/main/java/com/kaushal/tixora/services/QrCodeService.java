package com.kaushal.tixora.services;

import com.kaushal.tixora.domain.entities.QrCode;
import com.kaushal.tixora.domain.entities.Ticket;

public interface QrCodeService {
    QrCode generateQrCode(Ticket ticket);
}
