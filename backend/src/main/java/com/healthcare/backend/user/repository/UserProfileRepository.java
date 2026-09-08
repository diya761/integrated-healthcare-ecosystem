package com.healthcare.backend.user.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.user.entity.UserProfile;
import com.healthcare.backend.user.entity.Users;


public interface UserProfileRepository extends JpaRepository<UserProfile, UUID>{

    Optional<UserProfile> findByUser(Users user);

}
