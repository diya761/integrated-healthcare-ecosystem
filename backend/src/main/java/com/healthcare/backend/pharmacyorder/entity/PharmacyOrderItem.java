package com.healthcare.backend.pharmacyorder.entity;

import java.util.UUID;

import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.prescription.entity.PrescriptionItem;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
@Entity 
public class PharmacyOrderItem {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private PharmacyOrder pharmacyOrder;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_item_id", nullable = true)
    private PrescriptionItem prescriptionItem;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispensed_medicine_id", nullable = false)
    private PharmacyInventoryItem dispensedMedicine;

    private boolean hasPrescription;

    private Long dispensedQuantity;
}
