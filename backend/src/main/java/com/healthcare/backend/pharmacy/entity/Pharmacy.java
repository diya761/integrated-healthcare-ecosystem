package com.healthcare.backend.pharmacy.entity;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.entity.Hospital;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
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
@Table(
    uniqueConstraints = @UniqueConstraint(columnNames = {"name", "hospital"})
)
public class Pharmacy {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = false)
    private Hospital hospital;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String licenceNumber;

    @Column(nullable = false)
    private String phoneNumber;

    @Column(nullable = false)
    private String email;
    
    @Embedded
    private Address address;

    private String operating_hours;

    private Boolean active = true;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "additionalDetails", columnDefinition = "jsonb")
    private Map<String, Object> additionalDetails = new HashMap<>();
}
