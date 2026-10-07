package com.healthcare.backend.hospital.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.role.entity.Role;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "hospitals", uniqueConstraints = @UniqueConstraint(columnNames = { "name", "email" }))
public class Hospital {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, updatable = false)
    private String name;

    @Column(nullable = false, updatable = false)
    private String registrationNo;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false, updatable = false)
    private String email;

    @Embedded
    private Address address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HospitalStatus status;

    @Column(nullable = false)
    private String adminEmail;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "hospital",
                cascade = CascadeType.ALL,
                fetch = FetchType.LAZY
    )
    private List<Role> roles = new ArrayList<>();

    public Hospital(String name, String registrationNo,
            String phone, String email, Address address,
            HospitalStatus status, String adminEmail) {
        this.name = name;
        this.registrationNo = registrationNo;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.status = status;
        this.adminEmail = adminEmail;
    }
}
