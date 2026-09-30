package com.healthcare.backend.user.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.user.entity.Users;

public interface UserRepository extends JpaRepository<Users, UUID> {

    Optional<Users> findByIdAndEnabledTrue(UUID userId);

    Optional<Users> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndEnabledTrue(String email);

    @Query("""
                SELECT u FROM Users u
                LEFT JOIN FETCH u.identities i
                LEFT JOIN FETCH i.role
                LEFT JOIN FETCH i.hospital
                WHERE u.email = :email
            """)
    Optional<Users> findByEmailWithIdentities(@Param("email") String email);

    @Query("""
                SELECT u FROM Users u
                LEFT JOIN FETCH u.identities i
                LEFT JOIN FETCH i.role r
                LEFT JOIN FETCH i.hospital h
                WHERE h.id = :hospitalId
                AND r.name = 'ROLE_HOSPITAL_ADMIN'
            """)
    Optional<Users> findHospitalAdmin(@Param("hospitalId") UUID hospitalId);

    Optional<Users> findByEmailAndEnabledTrue(String email);

    @Query("""
            SELECT u FROM Users u
                LEFT JOIN FETCH u.identities i
                LEFT JOIN FETCH i.role r
                LEFT JOIN FETCH i.hospital h
                WHERE r.name = 'SUPER_ADMIN'
            """)
    Optional<Users> findSuperAdmin();

}
