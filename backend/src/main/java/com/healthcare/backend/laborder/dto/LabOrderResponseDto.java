package com.healthcare.backend.laborder.dto;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor
public class LabOrderResponseDto {

    private UUID labOrderId;

    private String hospitalName;

    private UUID appointmentId;

    private String patientEmail;

    private Map<String, Object> additionalDetails;

    private List<LabOrderItemResponseDto> orderItemsRequest;

    private LabOrderStatusEnum status;

}
