package com.healthcare.backend.common.storage.supabase;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriUtils;

import com.healthcare.backend.common.storage.FileStorageService;
import com.healthcare.backend.common.storage.StorageProperties;

@Service
public class SupabaseStorageService implements FileStorageService {

    private final RestClient restClient;
    private final SupabaseStorageProperties supabaseProperties;
    private final StorageProperties storageProperties;

    public SupabaseStorageService(
            SupabaseStorageProperties supabaseProperties,
            StorageProperties storageProperties) {

        this.supabaseProperties = supabaseProperties;
        this.storageProperties = storageProperties;

        this.restClient = RestClient.builder()
                .baseUrl(supabaseProperties.getUrl().replaceAll("/+$", ""))
                .defaultHeader("apikey", supabaseProperties.getSecretKey())
                .defaultHeader(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + supabaseProperties.getSecretKey())
                .build();
    }

    @Override
    public String upload(
            InputStream inputStream,
            long fileSize,
            String contentType,
            String objectKey) {

        try {
            byte[] fileBytes = inputStream.readAllBytes();

            String bucket = encodeSegment(storageProperties.getBucket());
            String key = encodePath(objectKey);

            String uploadUrl = supabaseProperties.getUrl().replaceAll("/+$", "")
                    + "/storage/v1/object/" + bucket + "/" + key;

            restClient.post()
                    .uri(uploadUrl)
                    .contentType(MediaType.parseMediaType(contentType))
                    .header("x-upsert", "false")
                    .body(fileBytes)
                    .retrieve()
                    .toBodilessEntity();

            return objectKey;

        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded file", e);
        }
    }

    @Override
    public String generateSignedUrl(String objectKey, Duration expiry) {

        String bucket = encodeSegment(storageProperties.getBucket());
        String key = encodePath(objectKey);

        String signedUrlEndpoint = "/storage/v1/object/sign/" + bucket + "/" + key;

        Map<?, ?> response = restClient.post()
                .uri(signedUrlEndpoint)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("expiresIn", expiry.toSeconds()))
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("signedURL") == null) {
            throw new IllegalStateException(
                    "Failed to generate signed URL");
        }

        String signedPath = response.get("signedURL").toString();

        if (signedPath.startsWith("http")) {
            return signedPath;
        }
        String baseUrl = supabaseProperties.getUrl().replaceAll("/+$", "");

        if (signedPath.startsWith("/storage/v1")) {
            return baseUrl + signedPath;
        }

        if (signedPath.startsWith("/")) {
            return baseUrl + "/storage/v1" + signedPath;
        }

        return baseUrl + "/storage/v1/" + signedPath;
    }

    @Override
    public void delete(String objectKey) {

        String bucket = encodeSegment(storageProperties.getBucket());
        String key = encodePath(objectKey);

        String deleteUrl = supabaseProperties.getUrl().replaceAll("/+$", "")
                + "/storage/v1/object/" + bucket + "/" + key;

        restClient.post()
                .uri(deleteUrl)
                .retrieve()
                .toBodilessEntity();
    }

    private String encodePath(String objectKey) {

        return Arrays.stream(objectKey.split("/"))
                .map(this::encodeSegment)
                .reduce((a, b) -> a + "/" + b)
                .orElse("");
    }

    private String encodeSegment(String value) {

        return UriUtils.encodePathSegment(
                value, StandardCharsets.UTF_8);
    }
}
