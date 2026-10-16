package com.healthcare.backend.pharmacy.dto;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class UpdatePharmacyDto {

    @NotNull 
    private String name;

    @NotNull 
    private UUID hospitalId;

    @NotNull 
    private String phoneNumber;

    @NotNull 
    private String email;

    private Address address;

    private String operatingHours;

    private Map<String, Object> additionalDetails =  new HashMap<>();

}
