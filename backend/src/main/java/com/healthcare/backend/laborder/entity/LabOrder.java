package com.healthcare.backend.laborder.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;
import com.healthcare.backend.user.entity.Users;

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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@Entity 
public class LabOrder {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = false)
    private Hospital hospital;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = true)
    private Appointment appointment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = true)
    private Users patient;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "additionalDetails", columnDefinition = "jsonb")
    private Map<String, Object> additionalDetails = new HashMap<>(); // in case patient is not registered with system

    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "order_items")
    private List<LabOrderItem> orderItems = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private LabOrderStatusEnum status = LabOrderStatusEnum.PENDING;

    @JoinColumn(nullable = true)
    private BigDecimal totalAmount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = true)
    private Users createdBy;

    @CreationTimestamp
    private LocalDateTime createdAt;

    private LocalDateTime submittedAt;
}
