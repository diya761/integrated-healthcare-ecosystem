package com.healthcare.backend.laboratory.entity;

import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.laborder.entity.LabOrder;

import java.time.LocalDateTime;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter
@NoArgsConstructor
@Entity 
@Table( uniqueConstraints = {@UniqueConstraint(columnNames = { "lab_order_id", "test_id" })})
public class LabTestRequest {
    
    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "lab_order_id", nullable = false)
    private LabOrder labOrder;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "test_id", nullable = false)
    private LabTest test;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "conducted_by_id", nullable = true)
    private HospitalUsersIdentity conductedBy;

    private String requestedStaffEmail;

    @Column(nullable = true)
    private String resultReportUrl;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "lab_id", nullable = false)
    private Laboratory lab;

    @CreationTimestamp 
    private LocalDateTime createdAt;

    @UpdateTimestamp 
    private LocalDateTime updatedAt;

    public LabTestRequest(
    UUID id, 
    LabOrder labOrder, 
    LabTest test, 
    HospitalUsersIdentity conductedBy, 
    String resultReportUrl, 
    Laboratory lab, 
    LocalDateTime createdAt, 
    LocalDateTime updatedAt
) {
    this.id = id;
    this.labOrder = labOrder;
    this.test = test;
    this.conductedBy = conductedBy;
    this.resultReportUrl = resultReportUrl;
    this.lab = lab;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
}
}
