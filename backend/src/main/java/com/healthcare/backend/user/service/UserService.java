package com.healthcare.backend.user.service;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.auth.dto.RegisterResponseDto;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.user.dto.ProfileDto;
import com.healthcare.backend.user.dto.UpdateUserRequestDto;
import com.healthcare.backend.user.dto.UserResponseDto;
import com.healthcare.backend.user.entity.UserProfile;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserProfileRepository;
import com.healthcare.backend.user.repository.UserRepository;

@Service
public class UserService {

    private UserRepository userRepository;
    private UserProfileRepository userProfileRepository;
    private PasswordEncoder passwordEncoder;
    private HospitalJoinRepository hospitalJoinRepository;
    private HospitalRepository hospitalRepository;

    public UserService(UserRepository userRepository,
            UserProfileRepository userProfileRepository,
            PasswordEncoder passwordEncoder,
            HospitalJoinRepository hospitalJoinRepository,
            HospitalRepository hospitalRepository) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
    }

    public Boolean isUserExists(String email){

        Boolean result = userRepository.existsByEmailAndEnabledTrue(email);

        return result;
    }

    @Auditable (
        action = "USER_REGISTERED",
        entityType = "USERS",
        entityId = "#request.email"
    )
    public RegisterResponseDto registerUser(RegisterRequestDto request) {

        if (userRepository.existsByEmailAndEnabledTrue(request.getEmail())) {
            throw new DuplicateResourceException("Account already exists with this email.");
        }

        Users user = new Users(
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()));

        UserProfile profile = new UserProfile();
        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setPhone(request.getPhone());
        profile.setUser(user);

        Users saved = userRepository.save(user);
        userProfileRepository.save(profile);

        return new RegisterResponseDto(
            saved.getId(),
            saved.getEmail(),
            "User registered successfully with userId: " + user.getId()
        );

    }

    @Auditable (
        action = "USER_PROFILE_UPDATED",
        entityType = "USERS",
        entityId = "#userId"
    )
    public String updateUserProfile(UUID userId, UpdateUserRequestDto request) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Profile doest not exist for this user."));

        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setBloodGroup(request.getBloodGroup());
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setMetadata(request.getMetadata());
        profile.setPhone(request.getPhone());
        profile.setAddress(request.getAddress());

        userProfileRepository.save(profile);

        return "User Profile Updated Successfully";
    }

    public ProfileDto viewProfile(UUID userId) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Profile doest not exist for this user."));

        return new ProfileDto(
            profile.getFirstName(),
            profile.getLastName(),
            profile.getPhone(),
            user.getEmail(),
            Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears(),
            profile.getDateOfBirth(),
            profile.getBloodGroup(),
            profile.getAddress(),
            profile.getMetadata()
        );
    }

    public ProfileDto viewPatientProfile(UUID patientId) {

        HospitalUsersIdentity patient = hospitalJoinRepository.findById(patientId).orElseThrow(
            () -> new ResourceNotFoundException("Patient doest not exist.")
        );

        Users user = userRepository.findById(patient.getUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Profile doest not exist for this user."));

        return new ProfileDto(
            profile.getFirstName(),
            profile.getLastName(),
            profile.getPhone(),
            user.getEmail(),
            Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears(),
            profile.getDateOfBirth(),
            profile.getBloodGroup(),
            profile.getAddress(),
            profile.getMetadata()
        );
    }

    @Auditable (
        action = "USER_PROFILE_DEACTIVATED",
        entityType = "USERS",
        entityId = "#userId"
    )
    public void deactivateUser(UUID userId) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Profile doest not exist for this user."));

        profile.setActive(false);
        userProfileRepository.save(profile);

        user.setEnabled(false);
        userRepository.save(user);
    }

    public List<UserResponseDto> viewAllHospitalUsers(UUID hospitalId) {
        Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital does not exist."));

        List<HospitalUsersIdentity> identities = hospitalJoinRepository.findByHospital(hospital);

        List<Users> users = identities.stream().map(
                identity -> userRepository.findByIdAndEnabledTrue(identity.getUser().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("User not found")))
                .toList();
        if (users.isEmpty()) {
            throw new ResourceNotFoundException("No user exists in this hospital.");
        }

        List<UserProfile> profiles = users.stream().map(
                user -> userProfileRepository.findByUser(user)
                        .orElseThrow(() -> new ResourceNotFoundException("Profile not available for this user.")))
                .toList();

        List<UserResponseDto> response = new ArrayList<>();
        for (UserProfile profile : profiles) {
            response.add(new UserResponseDto(
                    profile.getFirstName(),
                    profile.getLastName(),
                    profile.getPhone(),
                    profile.getDateOfBirth(),
                    profile.getBloodGroup(),
                    profile.getAddress()));
        }

        return response;
    }

    public Users fetchCurrentUser() {
        // Extract the currently authenticated user session
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            throw new AccessDeniedException("Unauthenticated access attempt.");
        }

        // Extract the verified email from the stateless JWT Principal
        String currentSessionUserEmail;
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            currentSessionUserEmail = jwt.getSubject();
        } else {
            throw new AccessDeniedException("Invalid authentication principal type.");
        }

        // Fetch user context by their email
        Users currentUser = userRepository.findByEmailWithIdentities(currentSessionUserEmail)
                .orElse(null);

        return currentUser;
    }
}
