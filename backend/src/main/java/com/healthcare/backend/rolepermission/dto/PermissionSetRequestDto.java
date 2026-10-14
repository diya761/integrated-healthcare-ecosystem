package com.healthcare.backend.rolepermission.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PermissionSetRequestDto {

    @NotNull
    private UUID roleId;

    @NotNull
    private UUID permissionId;

    public PermissionSetRequestDto(UUID roleId, UUID permissionId) {
        this.roleId = roleId;
        this.permissionId = permissionId;
    }
}
