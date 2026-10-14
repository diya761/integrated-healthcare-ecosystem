package com.healthcare.backend.prescription.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PrescriptionResponseDto {

    private UUID prescriptionId;
    private String doctorName;
    private String patientName;
    private LocalDate appointmentDate;
    private UUID appointmentId;
    private List<PrescriptionItemResponseDto> items = new ArrayList<>();

    public PrescriptionResponseDto(UUID prescriptionId, String doctorName, String patientName,
            LocalDate appointmentDate, UUID appointmentId, List<PrescriptionItemResponseDto> items) {
        this.prescriptionId = prescriptionId;
        this.doctorName = doctorName;
        this.patientName = patientName;
        this.appointmentDate = appointmentDate;
        this.appointmentId = appointmentId;
        this.items = items;
    }
}
