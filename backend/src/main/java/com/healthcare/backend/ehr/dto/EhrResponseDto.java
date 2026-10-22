package com.healthcare.backend.ehr.dto;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class EhrResponseDto {

    private UUID ehrId;

    private UUID appointmentId;

    private LocalDate appointmentDate;

    private String clinicalNotes;

    private String diagnosis;

    private Map<String, Object> vitals = new HashMap<>();

    private UUID prescriptionId;

    public EhrResponseDto(UUID ehrId, UUID appointmentId, LocalDate appointmentDate, String clinicalNotes,
            String diagnosis, Map<String, Object> vitals, UUID prescriptionId) {
        this.ehrId = ehrId;
        this.appointmentId = appointmentId;
        this.appointmentDate = appointmentDate;
        this.clinicalNotes = clinicalNotes;
        this.diagnosis = diagnosis;
        this.vitals = vitals;
        this.prescriptionId = prescriptionId;
    }
}
