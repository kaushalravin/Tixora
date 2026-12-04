package com.kaushal.tixora.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateTicketTypeRequest {

    private UUID id;
    private String name;
    private Integer totalAvailable;
    private Double price;
    private String description;
}
