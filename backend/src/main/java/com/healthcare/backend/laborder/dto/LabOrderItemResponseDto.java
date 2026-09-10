package com.healthcare.backend.laborder.dto;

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
public class LabOrderItemResponseDto {

    private UUID itemId;
    
    private UUID labOrderId;

    private String labTestName;

    private String labStaffEmail;

    private LabOrderStatusEnum status;

    private String resultReportUrl;

}
