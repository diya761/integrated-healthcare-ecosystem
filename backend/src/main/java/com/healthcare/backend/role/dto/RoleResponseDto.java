package com.healthcare.backend.role.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RoleResponseDto {

    private UUID id;
    private String roleName;
    private UUID hospitalId;
    private String hospitalName;

}
