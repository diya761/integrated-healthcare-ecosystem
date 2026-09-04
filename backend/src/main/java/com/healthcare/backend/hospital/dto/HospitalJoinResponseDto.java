package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HospitalJoinResponseDto {

    private UUID id;
    private String hospitalName;
    private String roleName;
    private String message;

}
