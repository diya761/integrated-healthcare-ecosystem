package com.healthcare.backend.rolepermission.dto;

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
public class PermissionSetRequestDto {

    @NotNull
    private UUID roleId;

    @NotNull
    private UUID permissionId;

}
