package com.glownest.backend.dto;

import java.time.LocalTime;

public record PublicSalonResponse(
        Long id,
        String name,
        String description,
        String address,
        String city,
        String phone,
        String category,
        LocalTime openingTime,
        LocalTime closingTime,
        String imageUrl
) {}