package com.healthcare.backend.ehr.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.laborder.entity.LabOrderItem;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class EhrResponseDto {
 
    private UUID ehrId;

    private UUID appointmentId;

    private LocalDate appointmentDate;

    private String clinicalNotes;

    private Map<String, Object> diagnosis;

    private Map<String, Object> vitals;

    private List<LabOrderItem> labOrderItems;

    private UUID prescriptionId; 
}
