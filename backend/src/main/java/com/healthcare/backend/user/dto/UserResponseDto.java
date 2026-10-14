package com.healthcare.backend.user.dto;

import java.time.LocalDate;

import com.healthcare.backend.common.entity.Address;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UserResponseDto {

    private String firstName;

    private String lastName;

    private String phone;

    private LocalDate dateOfBirth;

    private String bloodGroup;

    private Address address;

    public UserResponseDto(String firstName, String lastName, String phone, LocalDate dateOfBirth, String bloodGroup,
            Address address) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.dateOfBirth = dateOfBirth;
        this.bloodGroup = bloodGroup;
        this.address = address;
    }
}
