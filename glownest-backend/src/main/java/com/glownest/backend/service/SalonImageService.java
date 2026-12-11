package com.glownest.backend.service;

import com.glownest.backend.entity.Salon;
import com.glownest.backend.repository.SalonRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class SalonImageService {

    private static final long MAX_SIZE = 5 * 1024 * 1024;

    private static final String IMAGE_URL_PREFIX =
            "/uploads/salon-images/";

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final SalonRepository salonRepository;
    private final Path uploadDirectory;

    public SalonImageService(
            SalonRepository salonRepository,
            @Value("${app.upload.dir:./uploads/salon-images}")
            String uploadDirectory) {

        this.salonRepository = salonRepository;

        this.uploadDirectory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();
    }

    @Transactional
    public String uploadImage(String email, MultipartFile file) {

        Salon salon = getVendorSalon(email);

        validateImage(file);

        String extension = getExtension(file.getContentType());

        String filename = UUID.randomUUID() + extension;

        try {

            Files.createDirectories(uploadDirectory);

            Path destination = uploadDirectory.resolve(filename)
                    .normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid filename"
                );
            }

            Files.copy(
                    file.getInputStream(),
                    destination,
                    StandardCopyOption.REPLACE_EXISTING
            );

            String oldImageUrl = salon.getImageUrl();

            salon.setImageUrl(IMAGE_URL_PREFIX + filename);

            salonRepository.save(salon);

            deleteOldImage(oldImageUrl);

            return salon.getImageUrl();

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save salon image"
            );
        }
    }

    @Transactional
    public void deleteImage(String email) {

        Salon salon = getVendorSalon(email);

        String oldImageUrl = salon.getImageUrl();

        salon.setImageUrl(null);

        salonRepository.save(salon);

        deleteOldImage(oldImageUrl);
    }

    private Salon getVendorSalon(String email) {

        return salonRepository.findByVendor_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found"
                ));
    }

    private void validateImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image"
            );
        }

        if (file.getSize() > MAX_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size must not exceed 5 MB"
            );
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, PNG and WebP images are allowed"
            );
        }
    }

    private String getExtension(String contentType) {

        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported image format"
            );
        };
    }

    private void deleteOldImage(String imageUrl) {

        if (imageUrl == null ||
                !imageUrl.startsWith(IMAGE_URL_PREFIX)) {
            return;
        }

        String filename = imageUrl.substring(
                IMAGE_URL_PREFIX.length()
        );

        Path oldFile = uploadDirectory.resolve(filename)
                .normalize();

        if (!oldFile.startsWith(uploadDirectory)) {
            return;
        }

        try {
            Files.deleteIfExists(oldFile);
        } catch (IOException ignored) {
            // The new image remains saved even if old-file cleanup fails.
        }
    }
}