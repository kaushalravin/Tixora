package com.kaushal.tixora.domain.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateTicketTypeResponseDto {
    private UUID id;
    private String name;
    private String description;
    private Integer totalAvailable;
    private Double price;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
