package com.healthcare.backend.medicine.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@Entity 
public class Medicine {

    @Id 
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String genericName;

    private String brandName;

    private String dosageForm;

    @Column(nullable = false)
    private String strength;

    @Column(nullable = false)
    private String manufacturer;

    @Column(nullable = false)
    private boolean requiresPrescription = false;

}
