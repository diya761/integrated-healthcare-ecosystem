package com.healthcare.backend.role.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.role.entity.Role;

public interface RoleRepository extends JpaRepository<Role, UUID>{

    Optional<Role> findByRoleName(String roleName);
}
