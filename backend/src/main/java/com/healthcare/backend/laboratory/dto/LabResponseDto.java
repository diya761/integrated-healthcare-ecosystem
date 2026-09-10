package com.healthcare.backend.laboratory.dto;

import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class LabResponseDto {

    private UUID labId;
    private String labName;
    private String hospitalName;
    private List<String> testNames;
}
