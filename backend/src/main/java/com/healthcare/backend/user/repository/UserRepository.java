package com.healthcare.backend.user.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.user.entity.Users;


public interface UserRepository extends JpaRepository<Users, UUID>{

    Optional<Users> findByEmail(String email);
}
