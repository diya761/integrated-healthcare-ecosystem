package com.healthcare.backend.laborder.dto;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CreateLabOrderDto {

    private UUID hospitalId;

    private UUID labId;

    private UUID appointmentId;

    @NotNull
    private String patientEmail;

    private Map<String, Object> additionalDetails = new HashMap<>();

    private List<CreateLabOrderItemDto> orderItemsRequest = new ArrayList<>();
}
