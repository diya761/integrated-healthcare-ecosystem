package com.healthcare.backend.prescription.entity;

import java.util.UUID;

import com.healthcare.backend.medicine.entity.Medicine;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@Entity 
@Table( uniqueConstraints = {@UniqueConstraint(columnNames = { "prescription_id", "medicine_id" })})
public class PrescriptionItem {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "prescription_id", nullable = false)
    private Prescription prescription;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "medicine_id", nullable = true)
    private Medicine medicine;

    @Column(nullable = false)
    private Integer consumptionDosage;
    
    @Column(nullable = false)
    private Integer frequency;
    
    @Column(nullable = false)
    private Integer consumptionDuration;

    @Column(nullable = false)
    private String durationUnit;

    private String additionalDetails;
}
