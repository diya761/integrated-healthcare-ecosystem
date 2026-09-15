package com.healthcare.backend.notification.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class NotificationResponseDto {

    private UUID notificationId;

    private String title;

    private String message;

    private LocalDateTime createdAt;
}
