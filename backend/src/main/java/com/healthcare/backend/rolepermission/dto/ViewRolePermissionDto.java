package com.healthcare.backend.rolepermission.dto;

import java.util.ArrayList;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ViewRolePermissionDto {
    
    private String roleName;
    private List<String> permissions = new ArrayList<>();
}
