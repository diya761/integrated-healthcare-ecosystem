package com.healthcare.backend.notification.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreateNotifcationDto {

    @NotNull 
    private UUID sentToUserId;

    @NotNull 
    private String title;

    @NotNull 
    private String message;
}
