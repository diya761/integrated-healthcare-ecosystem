package com.healthcare.backend.hospital.entity;

import java.util.UUID;


import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.laborartory.entity.Laboratory;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.user.entity.Users;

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
    name = "hospital_users_identity",
    uniqueConstraints = {
        // Prevents assigning the exact same role to a user multiple times in one hospital
        @UniqueConstraint(columnNames = {"hospital_id", "user_id", "role_id"}) 
    }
)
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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = true)
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_id", nullable = true)
    private Laboratory lab;

}
