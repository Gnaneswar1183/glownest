package com.glownest.backend.dto;

import java.time.LocalTime;

public record SalonResponse(
        Long id,
        String name,
        String description,
        String address,
        String city,
        String phone,
        String category,
        LocalTime openingTime,
        LocalTime closingTime,
        boolean active,
        String vendorEmail,
        String imageUrl
) {}