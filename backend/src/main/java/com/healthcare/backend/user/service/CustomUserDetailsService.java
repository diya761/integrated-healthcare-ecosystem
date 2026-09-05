package com.healthcare.backend.user.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.healthcare.backend.user.entity.CustomUserDetails;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

@Service
public class CustomUserDetailsService implements UserDetailsService{

    private UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) 
        throws UsernameNotFoundException {

        Users user = userRepository.findByEmailWithIdentities(email)
                        .orElseThrow(() -> new UsernameNotFoundException(
                            "User not found.")); 

        return new CustomUserDetails(user);
    }

}
