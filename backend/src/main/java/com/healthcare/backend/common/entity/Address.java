package com.healthcare.backend.common.entity;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Embeddable
@Getter
@Setter
public class Address {

    private String addressLine;
    private String city;
    private String State;
    private String Country;
    private String pinCode;
}
