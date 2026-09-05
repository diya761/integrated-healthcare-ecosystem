package com.healthcare.backend.rolepermission.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AddPermissionRequestDto {

    @NotNull
    private String name;

    private String description;

}
