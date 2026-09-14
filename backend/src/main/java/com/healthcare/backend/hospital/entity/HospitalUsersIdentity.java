package com.healthcare.backend.hospital.entity;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.user.entity.Users;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapKeyJoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "hospital_users_identity", uniqueConstraints = {
        // Prevents assigning the exact same role to a user multiple times in one
        // hospital
        @UniqueConstraint(columnNames = { "hospital_id", "user_id", "role_id" })
})
public class HospitalUsersIdentity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // a user could belong to multiple hospitals
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "hospital_id", nullable = true)
    private Hospital hospital;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private Users user;

    // a user could have multiple roles in same hospital
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
        name = "doctor_department_fees", 
        joinColumns = @JoinColumn(name = "doctor_id")
    )
    @MapKeyJoinColumn(name = "department_id", nullable = true) // Maps the Entity key: department
    @Column(name = "consultation_fee") // Maps the Basic value: consultation fee
    private Map<Department, BigDecimal> departmentConsultationFee = new HashMap<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "hospital_user_labs", 
        joinColumns = @JoinColumn(name = "hospital_user_id"), 
        inverseJoinColumns = @JoinColumn(name = "lab_id")
    )
    private List<Laboratory> labs = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "hospital_user_pharmacies", 
        joinColumns = @JoinColumn(name = "hospital_user_id"), 
        inverseJoinColumns = @JoinColumn(name = "pharmacy_id")
    )
    private List<Pharmacy> pharmacies = new ArrayList<>();

}
