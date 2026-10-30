package com.healthcare.backend.invoice.entity;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.healthcare.backend.invoice.enums.InvoiceItemStatus;
import com.healthcare.backend.invoice.enums.InvoiceType;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class InvoiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "invoice_id", nullable = false)
    private Invoice invoice;

    @Column(name = "reference_id", nullable = false)
    private UUID referenceId; // appointmentId, labOrderId, pharmacyOrderId

    @Enumerated(EnumType.STRING)
    private InvoiceType invoiceType; // CONSULTATION_FEE, LAB_TESTS_FEE, PHARMACY_ORDER_FEE

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "invoice_details", columnDefinition = "jsonb")
    private Map<String, Object> invoiceDetails = new HashMap<>();

    private BigDecimal itemTotal;

    @Enumerated(EnumType.STRING)
    private InvoiceItemStatus status = InvoiceItemStatus.PAYMENT_PENDING;
}
