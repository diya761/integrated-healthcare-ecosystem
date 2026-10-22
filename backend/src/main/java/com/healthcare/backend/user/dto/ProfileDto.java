package com.healthcare.backend.user.dto;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import com.healthcare.backend.common.entity.Address;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class ProfileDto {

    private String firstName;

    private String lastName;

    private String phone;

    private String email;

    private int age;

    private LocalDate dateOfBirth;

    private String bloodGroup;

    private Address address;

    private Map<String, Object> metadata = new HashMap<>();

    public ProfileDto(String firstName, String lastName, String phone, String email, int age, LocalDate dateOfBirth, 
                      String bloodGroup, Address address, Map<String, Object> metadata) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.email = email;
        this.age = age;
        this.dateOfBirth = dateOfBirth;
        this.bloodGroup = bloodGroup;
        this.address = address;
        this.metadata = metadata;
    }
}
