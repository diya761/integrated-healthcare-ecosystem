package com.healthcare.backend.ehr.dto;

import java.util.Map;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class EhrRequestDto {

    private UUID appointmentId;

    private UUID labOrderId;

    private UUID prescriptionId;

    @NotNull 
    @Size(max = 200)
    private String clinicalNotes;

    @NotNull 
    private Map<String, Object> diagnosis;

    private Map<String, Object> vitals;
}
