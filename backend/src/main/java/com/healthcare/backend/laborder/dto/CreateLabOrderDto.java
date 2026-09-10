package com.healthcare.backend.laborder.dto;

import java.util.List;
import java.util.Map;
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
public class CreateLabOrderDto {

    @NotNull 
    private UUID hospitalId;

    private UUID appointmentId;

    private String patientEmail;

    private Map<String, Object> additionalDetails;

    private List<CreateLabOrderItemDto> orderItemsRequest;
}
