package com.healthcare.backend.user.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.auth.dto.RegisterResponseDto;
import com.healthcare.backend.user.dto.ProfileDto;
import com.healthcare.backend.user.dto.UpdateUserRequestDto;
import com.healthcare.backend.user.dto.UserResponseDto;
import com.healthcare.backend.user.service.UserService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/user")
public class UserController {

    private UserService userService;

    public UserController(UserService userService){
        this.userService = userService;
    }

    @GetMapping("/exists")
    public ResponseEntity<Boolean> isUserExists(@RequestParam String email) {

        Boolean response = userService.isUserExists(email);

        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDto> registerUser(@RequestBody RegisterRequestDto request) {

        RegisterResponseDto user = userService.registerUser(request);

        return ResponseEntity.ok(user);
    }
    
    @PutMapping("/update-profile/{userId}")
    @PreAuthorize("@hospitalSecurity.hasProfilePermission(#userId, 'UPDATE_PROFILE')")
    public ResponseEntity<String> updateUserProfile(@PathVariable UUID userId, @RequestBody UpdateUserRequestDto request) {
        
        String response = userService.updateUserProfile(userId, request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-profile")
    @PreAuthorize("@hospitalSecurity.hasProfilePermission(#userId, 'VIEW_PROFILE')")
    public ResponseEntity<ProfileDto> viewProfile(@RequestParam UUID userId) {

        ProfileDto profile = userService.viewProfile(userId);

        return ResponseEntity.ok(profile);
    }

    @GetMapping("/patient/view-profile")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ProfileDto> viewPatientProfile(@RequestParam UUID patientId) {

        ProfileDto profile = userService.viewPatientProfile(patientId);

        return ResponseEntity.ok(profile);
    }

    @PatchMapping("/deactivate/{userId}")
    @PreAuthorize("@hospitalSecurity.hasProfilePermission(#userId, 'DEACTIVATE_USER')")
    public ResponseEntity<String> deactivateUser(@PathVariable UUID userId){

        userService.deactivateUser(userId);
        return ResponseEntity.ok("User deactivated successfully.");
    }

    @GetMapping("/view-all")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_ALL_USERS')")
    public ResponseEntity<List<UserResponseDto>> viewAllHospitalUsers(@RequestParam UUID hospitalId) {
        
        List<UserResponseDto> response = userService.viewAllHospitalUsers(hospitalId);

        return ResponseEntity.ok(response);
    }
    
    
    

}
