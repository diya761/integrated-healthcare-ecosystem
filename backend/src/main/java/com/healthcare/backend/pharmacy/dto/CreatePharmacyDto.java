package com.healthcare.backend.pharmacy.dto;

import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreatePharmacyDto {

    @NotNull 
    private String name;

    @NotNull 
    private UUID hospitalId;

    @NotNull 
    private String licenceNumber;

    @NotNull 
    private String phoneNumber;

    @NotNull 
    private String email;

    private Address address;

    private String operating_hours;

    private Map<String, Object> additionalDetails;

}
