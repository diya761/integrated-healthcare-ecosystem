package com.healthcare.backend.pharmacy.dto;

import java.util.ArrayList;
import java.util.List;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class PharmacyInventoryResponseDto {

    private String pharmacyName;

    private String hospitalName;

    private List<InventoryItemResponseDto> items = new ArrayList<>();

    public PharmacyInventoryResponseDto(String pharmacyName, String hospitalName, List<InventoryItemResponseDto> items) {
        this.pharmacyName = pharmacyName;
        this.hospitalName = hospitalName;
        this.items = items;
    }
}
