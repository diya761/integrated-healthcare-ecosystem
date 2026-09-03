package com.healthcare.backend.patient.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/patient")
public class PatientController {

    @GetMapping
    public String hello() {
        return new String("Hello World!");
    }
    
}
