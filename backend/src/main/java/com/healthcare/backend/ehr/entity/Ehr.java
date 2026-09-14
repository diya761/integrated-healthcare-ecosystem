package com.healthcare.backend.ehr.entity;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.prescription.entity.Prescription;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@Entity 
public class Ehr {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = true)
    private Appointment appointment;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_order_id", nullable = true)
    private LabOrder labOrder;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_id", nullable = true)
    private Prescription prescription;

    @Column(nullable = false)
    private String clinicalNotes;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "diagnosis", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> diagnosis = new HashMap<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "vitals", columnDefinition = "jsonb")
    private Map<String, Object> vitals = new HashMap<>();
}
