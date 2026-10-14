package com.healthcare.backend.hospital.entity;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.pharmacy.entity.Pharmacy;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "hospital_join_requests")
public class HospitalJoinRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = false)
    private Hospital hospital;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Users user;

    // Stores the raw requested role name string, validated upon approval
    @Column(name = "requested_role_name", nullable = false)
    private String requestedRoleName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = true)
    private Department department;

    private BigDecimal consulationFee = BigDecimal.valueOf(0);

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_id", nullable = true)
    private Laboratory lab;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pharmacy_id", nullable = true)
    private Pharmacy pharmacy;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "identity_id", nullable = true)
    private HospitalUsersIdentity identity = null;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private HospitalJoinRequestStatus status = HospitalJoinRequestStatus.PENDING;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "metadata", columnDefinition = "jsonb")
    private Map<String, Object> metadata = new HashMap<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
