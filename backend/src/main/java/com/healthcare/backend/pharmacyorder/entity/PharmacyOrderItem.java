package com.healthcare.backend.pharmacyorder.entity;

import java.math.BigDecimal;
import java.util.UUID;

import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.pharmacyorder.enums.ItemStatusEnum;
import com.healthcare.backend.prescription.entity.PrescriptionItem;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table( uniqueConstraints = {@UniqueConstraint(columnNames = { "order_id", "prescription_item_id", "dispensed_medicine_id" })})
public class PharmacyOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pharmacy_id", nullable = false)
    private Pharmacy pharmacy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private PharmacyOrder pharmacyOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_item_id", nullable = true)
    private PrescriptionItem prescriptionItem;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispensed_medicine_id", nullable = false)
    private PharmacyInventoryItem dispensedMedicine;

    private boolean hasPrescription;

    private Long dispensedQuantity;

    @JoinColumn(nullable = false)
    private Long requestedQuantity;

    @JoinColumn(nullable = false)
    private BigDecimal unitPrice;

    @Enumerated (EnumType.STRING)
    private ItemStatusEnum status = ItemStatusEnum.ORDER_PLACED;
}
