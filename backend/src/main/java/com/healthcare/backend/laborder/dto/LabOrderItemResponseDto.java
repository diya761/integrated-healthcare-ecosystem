package com.healthcare.backend.laborder.dto;

import java.util.UUID;

import com.healthcare.backend.laborder.enums.LabOrderItemStatusEnum;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabOrderItemResponseDto {

    private UUID itemId;

    private UUID labOrderId;

    private String labTestName;

    private String labStaffEmail;

    private LabOrderItemStatusEnum status;

    private String resultReportUrl;

    public LabOrderItemResponseDto(UUID itemId, UUID labOrderId, String labTestName, String labStaffEmail,
            LabOrderItemStatusEnum status, String resultReportUrl) {
        this.itemId = itemId;
        this.labOrderId = labOrderId;
        this.labTestName = labTestName;
        this.labStaffEmail = labStaffEmail;
        this.status = status;
        this.resultReportUrl = resultReportUrl;
    }
}
