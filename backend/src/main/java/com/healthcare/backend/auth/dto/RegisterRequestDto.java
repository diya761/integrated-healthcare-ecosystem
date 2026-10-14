package com.healthcare.backend.auth.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class RegisterRequestDto {

    @NotBlank(message = "FirstName is mandatory")
    private String firstName;

    private String lastName;

    @NotBlank(message = "Phone No. is mandatory")
    @Size(max = 10, message = "Phone No. can be at max 10 characters")
    private String phone;

    @NotNull(message = "Date of Birth is mandatory")
    private LocalDate dateOfBirth;

    @Email(message = "Email must be valid and unique")
    @NotBlank(message = "Email is mandatory")
    private String email;

    @NotBlank(message = "Password is mandatory")
    @Size(min = 8, message = "Password must be of at least 8 characters")
    private String password;

     public RegisterRequestDto(String firstName, String lastName, String phone, LocalDate dateOfBirth, String email, String password) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.dateOfBirth = dateOfBirth;
        this.email = email;
        this.password = password;
    }
}
