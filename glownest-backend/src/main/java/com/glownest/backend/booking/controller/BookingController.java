package com.glownest.backend.booking.controller;

import com.glownest.backend.booking.dto.BookingRequest;
import com.glownest.backend.booking.dto.BookingResponse;
import com.glownest.backend.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/customer/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse createBooking(
            Authentication authentication,
            @Valid @RequestBody BookingRequest request) {

        return bookingService.createBooking(
                authentication.getName(), request);
    }

    @GetMapping("/customer/bookings")
    public List<BookingResponse> getCustomerBookings(
            Authentication authentication) {

        return bookingService.getCustomerBookings(
                authentication.getName());
    }

    @PatchMapping("/customer/bookings/{id}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {

        return bookingService.cancelBooking(
                id, authentication.getName());
    }

    @GetMapping("/vendor/bookings")
    public List<BookingResponse> getVendorBookings(
            Authentication authentication) {

        return bookingService.getVendorBookings(
                authentication.getName());
    }

    @PatchMapping("/vendor/bookings/{id}/accept")
    public BookingResponse acceptBooking(
            @PathVariable Long id,
            Authentication authentication) {

        return bookingService.acceptBooking(
                id, authentication.getName());
    }

    @PatchMapping("/vendor/bookings/{id}/reject")
    public BookingResponse rejectBooking(
            @PathVariable Long id,
            Authentication authentication) {

        return bookingService.rejectBooking(
                id, authentication.getName());
    }
}