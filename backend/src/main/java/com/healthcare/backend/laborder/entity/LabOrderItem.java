package com.healthcare.backend.laborder.entity;

import java.util.UUID;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;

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
@Table( uniqueConstraints = {@UniqueConstraint(columnNames = { "lab_order_id", "test_id" })})
public class LabOrderItem {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.PERSIST)
    @JoinColumn(name = "lab_order_id", nullable = false)
    private LabOrder labOrder;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "test_id", nullable = false)
    private LabTest labTest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_staff_id", nullable = true)
    private HospitalUsersIdentity labStaff;

    @Enumerated(EnumType.STRING)
    private LabOrderStatusEnum status = LabOrderStatusEnum.PENDING;

    @Column(nullable = true)
    private String resultReportUrl;

}
