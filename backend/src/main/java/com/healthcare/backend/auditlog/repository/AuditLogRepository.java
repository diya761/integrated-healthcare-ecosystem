package com.healthcare.backend.auditlog.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.auditlog.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {

}
