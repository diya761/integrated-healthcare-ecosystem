package com.healthcare.backend.laboratory.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabResponseDto {

    private UUID labId;
    private String labName;
    private String hospitalName;
    private Boolean active;

    public LabResponseDto(UUID labId, String labName, String hospitalName, Boolean active) {
        this.labId = labId;
        this.labName = labName;
        this.hospitalName = hospitalName;
        this.active = active;
    }
}
