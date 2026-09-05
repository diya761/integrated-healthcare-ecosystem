package com.healthcare.backend.rolepermission.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PermissionSetResponseDto {

    private String roleName;
    private String permissionName;
    private String message;
}
