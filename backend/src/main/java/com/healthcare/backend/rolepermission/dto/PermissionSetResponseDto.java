package com.healthcare.backend.rolepermission.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PermissionSetResponseDto {

    private String roleName;
    private String permissionName;
    private String message;

    public PermissionSetResponseDto(String roleName, String permissionName, String message) {
        this.roleName = roleName;
        this.permissionName = permissionName;
        this.message = message;
    }
}
