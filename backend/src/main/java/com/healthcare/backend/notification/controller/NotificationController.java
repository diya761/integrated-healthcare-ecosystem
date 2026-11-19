package com.healthcare.backend.notification.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.notification.dto.NotificationResponseDto;
import com.healthcare.backend.notification.service.NotificationService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;

@RestController 
@RequestMapping("/notification")
public class NotificationController {

    private NotificationService notificationService;

    public NotificationController(NotificationService notificationService){
        this.notificationService = notificationService;
    }

    @GetMapping("/view-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<NotificationResponseDto>> viewMyNotifications() {

        List<NotificationResponseDto> response = notificationService.viewMyNotifications();
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/delete")
    @PreAuthorize("@hospitalSecurity.hasNotificationPermission(#notificationId, 'DELETE_NOTIFICATION')")
    public ResponseEntity<String> deleteNotification(@RequestParam UUID notificationId) {

        notificationService.deleteNotification(notificationId);
        
        return ResponseEntity.ok().build();
    }
    
}
