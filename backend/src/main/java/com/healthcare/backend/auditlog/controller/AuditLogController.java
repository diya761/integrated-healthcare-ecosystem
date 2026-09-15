package com.healthcare.backend.auditlog.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.auditlog.entity.AuditLog;
import com.healthcare.backend.auditlog.service.AuditLogService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;


@RestController 
@RequestMapping("/audit-logs")
public class AuditLogController {
    
    private AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService){
        this.auditLogService = auditLogService;
    }

    @GetMapping("/view")
    @PreAuthorize("hasAuthority('SUPER_ADMIN')")
    public ResponseEntity<List<AuditLog>> viewLogs() {

        List<AuditLog> logs = auditLogService.viewLogs();

        return ResponseEntity.ok(logs);
    }
    
    
}
