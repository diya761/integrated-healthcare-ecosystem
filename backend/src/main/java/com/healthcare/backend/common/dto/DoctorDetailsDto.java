package com.healthcare.backend.common.dto;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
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
    private Map<String, Object> additionalInfo = new HashMap<>();

    public DoctorDetailsDto(UUID detailId, UUID doctorId, String doctorName, String doctorEmail, String doctorPhone,
            List<Map<String, Object>> departmentConsulationFee, UUID hospitalId, String hospitalName,
            String hospitalEmail, Address hospitalAddress, Map<String, Object> additionalInfo) {
        this.detailId = detailId;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.doctorEmail = doctorEmail;
        this.doctorPhone = doctorPhone;
        this.departmentConsulationFee = departmentConsulationFee;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.hospitalEmail = hospitalEmail;
        this.hospitalAddress = hospitalAddress;
        this.additionalInfo = additionalInfo;
    }
}
