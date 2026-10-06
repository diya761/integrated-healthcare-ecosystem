package com.healthcare.backend.hospital.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor
@AllArgsConstructor 
public class FetchStats {
    
    private long totalHospitals;
    private long activeHospitals;
    private long pendingRequests;
    private long deactivatedHospitals;
}
