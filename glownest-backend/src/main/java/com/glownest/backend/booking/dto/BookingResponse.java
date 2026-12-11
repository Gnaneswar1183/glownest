package com.glownest.backend.booking.dto;

import com.glownest.backend.booking.entity.BookingStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record BookingResponse(
        Long id,
        String customerName,
        String customerEmail,
        String salonName,
        String serviceName,
        LocalDate bookingDate,
        LocalTime startTime,
        LocalTime endTime,
        BigDecimal price,
        BookingStatus status,
        LocalDateTime createdAt
) {}