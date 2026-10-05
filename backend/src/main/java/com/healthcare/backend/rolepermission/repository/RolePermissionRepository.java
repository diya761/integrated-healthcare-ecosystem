package com.healthcare.backend.rolepermission.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.role.entity.Role;
import java.util.List;


public interface RolePermissionRepository extends JpaRepository<RolePermission, UUID>{

    @Query("""
        SELECT
        CASE WHEN COUNT(rp) > 0 THEN true ELSE false END
        FROM RolePermission rp
        JOIN rp.role r
        JOIN rp.permission p
        JOIN HospitalUsersIdentity i ON i.role = r
        JOIN i.user u
        WHERE u.email = :email
         AND i.hospital.id = :hospitalId
         AND LOWER(p.name) = LOWER(:permission)
    """)
    Boolean hasHospitalPermission(@Param("email") String email,
                                    @Param("hospitalId") UUID hospitalId,
                                    @Param("permission") String permission);

    List<RolePermission> findByRole(Role role);
                                    
}
