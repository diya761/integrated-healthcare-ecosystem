package com.healthcare.backend.laboratory.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreateLabTestDto {

    private String name;

    private String desription;

    private Double price;
}
