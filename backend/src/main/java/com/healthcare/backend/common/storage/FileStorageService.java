package com.healthcare.backend.common.storage;

import java.io.InputStream;
import java.time.Duration;

public interface FileStorageService {
    
    String upload(
        InputStream inputStream,
        long fileSize,
        String contentType,
        String objectKey
    );

    String generateSignedUrl(String objectKey, Duration expiry);

    void delete(String objectKey);
}
