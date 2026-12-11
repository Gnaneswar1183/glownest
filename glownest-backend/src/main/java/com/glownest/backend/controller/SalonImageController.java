package com.glownest.backend.controller;

import com.glownest.backend.service.SalonImageService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/vendor/salons/my-salon/image")
public class SalonImageController {

    private final SalonImageService salonImageService;

    public SalonImageController(
            SalonImageService salonImageService) {
        this.salonImageService = salonImageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestParam("image") MultipartFile image,
            Authentication authentication) {

        String imageUrl = salonImageService.uploadImage(
                authentication.getName(),
                image
        );

        return ResponseEntity.ok(
                Map.of("imageUrl", imageUrl)
        );
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteImage(
            Authentication authentication) {

        salonImageService.deleteImage(
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
}