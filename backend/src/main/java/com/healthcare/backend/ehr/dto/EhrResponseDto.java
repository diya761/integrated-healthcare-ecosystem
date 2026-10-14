package com.healthcare.backend.ehr.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.laborder.entity.LabOrderItem;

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

    private Map<String, Object> diagnosis = new HashMap<>();

    private Map<String, Object> vitals = new HashMap<>();

    private List<LabOrderItem> labOrderItems = new ArrayList<>();

    private UUID prescriptionId;

    public EhrResponseDto(UUID ehrId, UUID appointmentId, LocalDate appointmentDate, String clinicalNotes,
            Map<String, Object> diagnosis, Map<String, Object> vitals,
            List<LabOrderItem> labOrderItems, UUID prescriptionId) {
        this.ehrId = ehrId;
        this.appointmentId = appointmentId;
        this.appointmentDate = appointmentDate;
        this.clinicalNotes = clinicalNotes;
        this.diagnosis = diagnosis;
        this.vitals = vitals;
        this.labOrderItems = labOrderItems;
        this.prescriptionId = prescriptionId;
    }
}
