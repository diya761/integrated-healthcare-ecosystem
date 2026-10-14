package com.healthcare.backend.hospital.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class FetchStats {

    private long totalHospitals;
    private long activeHospitals;
    private long pendingRequests;
    private long deactivatedHospitals;

    public FetchStats(long totalHospitals, long activeHospitals, long pendingRequests, long deactivatedHospitals) {
        this.totalHospitals = totalHospitals;
        this.activeHospitals = activeHospitals;
        this.pendingRequests = pendingRequests;
        this.deactivatedHospitals = deactivatedHospitals;
    }
}
