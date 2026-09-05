package com.healthcare.backend.user.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.auth.dto.RegisterResponseDto;
import com.healthcare.backend.user.entity.UserProfile;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserProfileRepository;
import com.healthcare.backend.user.repository.UserRepository;

@Service
public class UserService {

    private UserRepository userRepository;
    private UserProfileRepository userProfileRepository;
    private PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, UserProfileRepository userProfileRepository, PasswordEncoder passwordEncoder){
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public RegisterResponseDto registerUser(RegisterRequestDto request){

        if(userRepository.findByEmail(request.getEmail()).isPresent()){
            throw new RuntimeException("Account already exists with this email.");
        }

        Users user = new Users(
            request.getEmail(),
            passwordEncoder.encode(request.getPassword())
        );

        System.out.println("==============================" + request.getPhone());


        UserProfile profile = new UserProfile();
        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setPhone(request.getPhone());
        profile.setUser(user);

        userRepository.save(user);
        userProfileRepository.save(profile);
        

        return new RegisterResponseDto("User registered successfully.");

    }
}
