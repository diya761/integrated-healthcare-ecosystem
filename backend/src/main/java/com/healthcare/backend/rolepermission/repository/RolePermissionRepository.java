package com.healthcare.backend.rolepermission.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.rolepermission.entity.RolePermission;

public interface RolePermissionRepository extends JpaRepository<RolePermission, UUID>{

}
