package com.healthcare.backend.hospital.entity;

import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.dto.HospitalAdminDetailsDto;
import com.healthcare.backend.hospital.enums.AddHospitalRequestStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "new_hospital_requests", uniqueConstraints = @UniqueConstraint(columnNames = { "name", "email" }))
public class NewHospitalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, updatable = false)
    private String hospitalName;

    @Column(nullable = false, updatable = false)
    private String registrationNo;

    @Column(nullable = false)
    private String hospitalPhone;

    @Column(nullable = false, updatable = false)
    private String hospitalEmail;

    @Column(nullable = true)
    private String adminEmail;

    @Column(nullable = true)
    @Embedded 
    private HospitalAdminDetailsDto adminDetails;

    @Embedded
    private Address address;

    @Enumerated (EnumType.STRING)
    private AddHospitalRequestStatus status = AddHospitalRequestStatus.PENDING;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
