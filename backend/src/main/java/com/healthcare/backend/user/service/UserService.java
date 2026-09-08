package com.healthcare.backend.user.service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.auth.dto.RegisterResponseDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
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
        HospitalRepository hospitalRepository){
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
    }

    public RegisterResponseDto registerUser(RegisterRequestDto request){

        if(userRepository.findByEmail(request.getEmail()).isPresent()){
            throw new RuntimeException("Account already exists with this email.");
        }

        Users user = new Users(
            request.getEmail(),
            passwordEncoder.encode(request.getPassword())
        );

        UserProfile profile = new UserProfile();
        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setPhone(request.getPhone());
        profile.setUser(user);

        userRepository.save(user);
        userProfileRepository.save(profile);
        

        return new RegisterResponseDto("User registered successfully with userId: " + user.getId());

    }

    public String updateUserProfile(UUID userId, UpdateUserRequestDto request){

        Users user = userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                                .orElseThrow(() -> new RuntimeException("Profile doest not exist for this user."));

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

    public UserProfile viewProfile(UUID userId){
        Users user = userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                                .orElseThrow(() -> new RuntimeException("Profile doest not exist for this user."));

        return profile;
    }

    public void deactivateUser(UUID userId){
        Users user = userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User doest not exist."));

        UserProfile profile = userProfileRepository.findByUser(user)
                                .orElseThrow(() -> new RuntimeException("Profile doest not exist for this user."));

        profile.setActive(false);
        userProfileRepository.save(profile);

        user.setEnabled(false);
        userRepository.save(user);
    }

    public List<UserResponseDto> viewAllHospitalUsers(UUID hospitalId){
        Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                            .orElseThrow(() -> 
                            new RuntimeException("Hospital does not exist."));
        
        List<HospitalUsersIdentity> identities = hospitalJoinRepository.findByHospital(hospital);
        System.out.println(identities);
        List<Users> users = identities.stream().map(
                            identity ->
                            userRepository.findByIdAndEnabledTrue(identity.getUser().getId()).orElseThrow(() -> 
                                new RuntimeException("Some error occured"))  
                        )
                        .toList();
        if(users.isEmpty()){
            throw new RuntimeException("No user exists in this hospital.");
        }

        List<UserProfile> profiles = users.stream().map(
                                    user -> 
                                    userProfileRepository.findByUser(user).orElseThrow(() -> new RuntimeException("Profile not available for this user."))
                                )
                                .toList();

        List<UserResponseDto> response = new ArrayList<>();
        for(UserProfile profile : profiles){
            response.add(new UserResponseDto(
                profile.getFirstName(),
                profile.getLastName(),
                profile.getPhone(),
                profile.getDateOfBirth(),
                profile.getBloodGroup(),
                profile.getAddress()
            ));
        }

        return response;
    }
}
