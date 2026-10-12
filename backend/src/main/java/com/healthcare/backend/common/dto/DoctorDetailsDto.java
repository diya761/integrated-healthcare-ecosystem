package com.healthcare.backend.common.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class DoctorDetailsDto {
    
    private UUID detailId;
    private UUID doctorId;
    private String doctorName;
    private String doctorEmail;
    private String doctorPhone;
    private List<Map<String, Object>> departmentConsulationFee = new ArrayList<>();
    private UUID hospitalId;
    private String hospitalName;
    private String hospitalEmail;
    private Address hospitalAddress;
    private Map<String, Object> additionalInfo;
}
