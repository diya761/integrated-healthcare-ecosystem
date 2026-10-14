package com.healthcare.backend.notification.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateNotificationDto {

    @NotNull
    private UUID sentToUserId;

    @NotNull
    private String title;

    @NotNull
    private String message;

    public CreateNotificationDto(UUID sentToUserId, String title, String message) {
        this.sentToUserId = sentToUserId;
        this.title = title;
        this.message = message;
    }
}
