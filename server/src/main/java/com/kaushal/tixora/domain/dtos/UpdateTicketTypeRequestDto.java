package com.kaushal.tixora.domain.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateTicketTypeRequestDto {

    private UUID id;

    @NotBlank(message="Name cannot be blank")
    private String name;

    @PositiveOrZero(message = "no of seats cannot be negative")
    private Integer totalAvailable;

    @PositiveOrZero(message = "price cannot be negative")
    private Double price;


    private String description;

}
