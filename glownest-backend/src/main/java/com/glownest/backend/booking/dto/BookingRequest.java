package com.glownest.backend.booking.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingRequest(

        @NotNull
        Long salonId,

        @NotNull
        Long serviceId,

        @NotNull
        LocalDate bookingDate,

        @NotNull
        LocalTime startTime

) {}