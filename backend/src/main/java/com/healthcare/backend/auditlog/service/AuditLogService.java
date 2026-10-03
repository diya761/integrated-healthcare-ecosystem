package com.healthcare.backend.auditlog.service;

import com.healthcare.backend.user.service.UserService;

import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.entity.AuditLog;
import com.healthcare.backend.auditlog.repository.AuditLogRepository;

@Service 
public class AuditLogService {

    private final UserService userService;
    private AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository, UserService userService){
        this.auditLogRepository = auditLogRepository;
        this.userService = userService;
    }

    public void createAuditLog(String action, String entityType, String entityId){

        AuditLog log = new AuditLog();
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        if(action.equalsIgnoreCase("LOGIN") || 
        action.equalsIgnoreCase("USER_REGISTERED") ||
        action.equalsIgnoreCase("NEW_HOSPITAL_REQUEST_CREATED")){
            log.setUser(null);
        }else
        {log.setUser(userService.fetchCurrentUser());}

        auditLogRepository.save(log);
    }

    public List<AuditLog> viewLogs(){

        return auditLogRepository.findAll();
    }
}
