package com.healthcare.backend.laborder.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter
@NoArgsConstructor 
@AllArgsConstructor 
public class ScheduleLabTestDto {
    private UUID itemId;
    private LocalDate scheduledDate;
    private LocalTime scheduledTime;
    private String labInstructions;
}
