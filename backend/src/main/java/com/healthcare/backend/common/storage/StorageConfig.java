package com.healthcare.backend.common.storage;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import com.healthcare.backend.common.storage.supabase.SupabaseStorageProperties;

@Configuration 
@EnableConfigurationProperties({
    StorageProperties.class,
    SupabaseStorageProperties.class
})
public class StorageConfig {
    
}
