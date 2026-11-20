package com.healthcare.backend.common.storage.supabase;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;


@Getter 
@Setter
@ConfigurationProperties(prefix = "supabase")
public class SupabaseStorageProperties {
    
    private String url;

    private String secretKey;
}
