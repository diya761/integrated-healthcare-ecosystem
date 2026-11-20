package com.healthcare.backend.common.storage;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Component
public class PdfFileValidator {

    private final StorageProperties storageProperties;

    public PdfFileValidator(StorageProperties storageProperties) {
        this.storageProperties = storageProperties;
    }

    public void validate(MultipartFile file) {

        // Check whether the file exists
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please upload a file.");
        }

        // Validate file size
        if (file.getSize() > storageProperties.getMaxFileSize()) {
            throw new IllegalArgumentException("PDF file size must not exceed 10 MB.");
        }

        // Validate content type
        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new IllegalArgumentException("Only PDF files are allowed.");
        }

        // Validate file extension
        String filename = file.getOriginalFilename();

        if (filename == null || !filename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("File must have a .pdf extension.");
        }

        // Validate PDF file signature (magic bytes)
        try {
            byte[] header = file.getInputStream().readNBytes(5);

            if (header.length != 5
                    || header[0] != '%'
                    || header[1] != 'P'
                    || header[2] != 'D'
                    || header[3] != 'F'
                    || header[4] != '-') {

                throw new IllegalArgumentException("Invalid PDF file.");
            }

        } catch (IOException e) {
            throw new IllegalArgumentException("Unable to read uploaded file.");
        }
    }
}
