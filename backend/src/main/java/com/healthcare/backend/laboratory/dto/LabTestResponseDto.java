package com.healthcare.backend.laboratory.dto;

import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabTestResponseDto {

    private UUID labId;
    private String labName;
    private String hospitalName;
    private String hospitalContact;
    private String hospitalEmail;
    private Address hospitalAddress;
    private UUID labTestId;
    private String name;
    private String description;
    private BigDecimal price;

    public LabTestResponseDto(UUID labId, String labName, String hospitalName, String hospitalContact, String hospitalEmail, Address hospitalAddress, UUID labTestId, String name, String description, BigDecimal price) {
        this.labId = labId;
        this.labName = labName;
        this.hospitalName = hospitalName;
        this.hospitalContact = hospitalContact;
        this.hospitalEmail = hospitalEmail;
        this.hospitalAddress = hospitalAddress;
        this.labTestId = labTestId;
        this.name = name;
        this.description = description;
        this.price = price;
    }
}
