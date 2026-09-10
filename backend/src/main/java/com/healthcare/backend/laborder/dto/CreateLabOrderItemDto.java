package com.healthcare.backend.laborder.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor
public class CreateLabOrderItemDto {

    @NotNull 
    private UUID labOrderId;

    @NotNull 
    private UUID labTestId;

    private UUID labStaffId;

}
