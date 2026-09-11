package com.healthcare.backend.medicine.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class MedicineRequestDto {

    @NotNull 
    private String genericName;

    private String brandName;

    private String dosageForm;

    @NotNull 
    private String strength;

    @NotNull
    private String manufacturer;

    @NotNull
    private boolean requiresPrescription;

}
