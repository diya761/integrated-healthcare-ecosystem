package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class HospitalJoinResponseDto {

    private UUID id;
    private String hospitalName;
    private String roleName;
    private String message;

    public HospitalJoinResponseDto(UUID id, String hospitalName, String roleName, String message) {
        this.id = id;
        this.hospitalName = hospitalName;
        this.roleName = roleName;
        this.message = message;
    }
}
