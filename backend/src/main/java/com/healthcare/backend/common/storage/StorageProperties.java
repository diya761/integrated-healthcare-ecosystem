package com.healthcare.backend.common.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
@ConfigurationProperties(prefix = "storage")
public class StorageProperties {
    
    private String provider;
    private String bucket;
    private long maxFileSize;
    private String allowedTypes;
}
