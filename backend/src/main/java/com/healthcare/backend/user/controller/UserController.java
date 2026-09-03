package com.healthcare.backend.user.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.auth.dto.RegisterResponseDto;
import com.healthcare.backend.user.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/user")
public class UserController {

    private UserService userService;

    public UserController(UserService userService){
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDto> registerUser(@RequestBody RegisterRequestDto request) {
        System.out.println("register called");
        RegisterResponseDto user = userService.registerUser(request);
        System.out.println("register done");
        return ResponseEntity.ok(user);
    }
    

}
