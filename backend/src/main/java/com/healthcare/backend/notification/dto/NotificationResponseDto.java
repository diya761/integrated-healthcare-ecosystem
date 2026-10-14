package com.healthcare.backend.notification.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class NotificationResponseDto {

    private UUID notificationId;

    private String title;

    private String message;

    private LocalDateTime createdAt;

    public NotificationResponseDto(UUID notificationId, String title, String message, LocalDateTime createdAt) {
        this.notificationId = notificationId;
        this.title = title;
        this.message = message;
        this.createdAt = createdAt;
    }
}
