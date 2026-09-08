package com.healthcare.backend.user.dto;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import com.healthcare.backend.common.entity.Address;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class UpdateUserRequestDto {

    private String firstName;

    private String lastName;

    private String phone;

    private LocalDate dateOfBirth;

    private String bloodGroup;

    private Address address;

    private Map<String, Object> metadata = new HashMap<>();

}
