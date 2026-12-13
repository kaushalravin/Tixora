package com.kaushal.tixora.services.Impl;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageConfig;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.kaushal.tixora.domain.entities.QrCode;
import com.kaushal.tixora.domain.entities.QrCodeStatusEnum;
import com.kaushal.tixora.domain.entities.Ticket;
import com.kaushal.tixora.exceptions.QrCodeGenerationException;
import com.kaushal.tixora.exceptions.QrCodeNotFoundException;
import com.kaushal.tixora.repositories.QrCodeRepository;
import com.kaushal.tixora.services.QrCodeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class QrCodeServiceImpl implements QrCodeService {

    private static final int QR_CODE_HEIGHT=300;
    private static final int QR_CODE_WIDTH=300;

    private final QrCodeRepository qrCodeRepository;
    private final QRCodeWriter qrCodeWriter;

    @Override
    public QrCode generateQrCode(Ticket ticket) {
        try {
            UUID uniqueId = UUID.randomUUID();
            String qrCodeImage = generateQrCodeImage(uniqueId);
            QrCode qrCode=new QrCode();
            qrCode.setId(uniqueId);
            qrCode.setStatus(QrCodeStatusEnum.ACTIVE);
            qrCode.setTicket(ticket);
            qrCode.setValue(qrCodeImage);

            qrCodeRepository.saveAndFlush(qrCode);
            return qrCode;
        }catch(WriterException | IOException ex){
            throw new QrCodeGenerationException("failed to generate QR code",ex);
        }
    }

    @Override
    public byte[] getQrCodeImageForUserAndTicket(UUID userId, UUID ticketId) {
        QrCode qrCode=qrCodeRepository.findByTicketIdAndTicketPurchaserId(ticketId,userId)
                .orElseThrow(()-> new QrCodeNotFoundException());
        try{
            return Base64.getDecoder().decode(qrCode.getValue());
        }catch(IllegalArgumentException ex){
            log.error("invalid base 64 QR code for ticket id:{}",ticketId,ex );
            throw new QrCodeNotFoundException();
        }
    }

    private String generateQrCodeImage(UUID uniqueId) throws WriterException,IOException {
        BitMatrix bitMatrix=qrCodeWriter.encode(
                uniqueId.toString(),
                BarcodeFormat.QR_CODE,
                QR_CODE_WIDTH,
                QR_CODE_HEIGHT
        );
        BufferedImage bufferedImage= MatrixToImageWriter.toBufferedImage(bitMatrix);
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()){
            ImageIO.write(bufferedImage,"PNG",baos);
            byte[] imageBytes=baos.toByteArray();
            return Base64.getEncoder().encodeToString(imageBytes);

        }
    }
}
