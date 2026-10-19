package com.healthcare.backend.pharmacy.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import com.healthcare.backend.medicine.entity.Medicine;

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
@Table(
    uniqueConstraints = @UniqueConstraint(columnNames = {"medicine", "pharmacyInventory"})
)
public class PharmacyInventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pharmacy_inventory_id", nullable = false)
    private PharmacyInventory pharmacyInventory;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "medicine_id", nullable = false)
    private Medicine medicine;

    @Column(nullable = false)
    private long stockQuantity = 0;

    private int restockIndicatorLevel;

    private String shelfLocation;

    @Column(nullable = false)
    private BigDecimal unitPrice;

    private LocalDate lastRestockedDate;    
}
