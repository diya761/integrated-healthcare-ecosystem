package com.healthcare.backend.prescription.dto;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class PrescriptionResponseDto {

    private UUID prescriptionId;
    private String doctorName;
    private String patientName;
    private LocalDate appointmentDate;
    private UUID appointmentId;
    private List<PrescriptionItemResponseDto> items;
}
