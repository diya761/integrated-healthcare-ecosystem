package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;

public interface HospitalJoinRepository extends JpaRepository<HospitalUsersIdentity, UUID> {

}
