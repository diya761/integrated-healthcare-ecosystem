package com.healthcare.backend.hospital.dto;
import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HospitalAdminDetailsDto {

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
}

