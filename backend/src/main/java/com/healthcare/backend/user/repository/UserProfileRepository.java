package com.healthcare.backend.user.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.user.entity.UserProfile;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID>{

}
