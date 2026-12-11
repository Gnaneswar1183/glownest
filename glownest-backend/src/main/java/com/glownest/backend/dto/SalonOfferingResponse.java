package com.glownest.backend.dto;

import java.math.BigDecimal;

public record SalonOfferingResponse(

        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer durationMinutes,
        String category,
        boolean active,
        Long salonId

) {}