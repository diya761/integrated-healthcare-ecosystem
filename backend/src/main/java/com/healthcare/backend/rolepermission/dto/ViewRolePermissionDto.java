package com.healthcare.backend.rolepermission.dto;

import java.util.ArrayList;
import java.util.List;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ViewRolePermissionDto {

    private String roleName;
    private List<String> permissions = new ArrayList<>();

    public ViewRolePermissionDto(String roleName, List<String> permissions) {
        this.roleName = roleName;
        this.permissions = permissions;
    }
}
