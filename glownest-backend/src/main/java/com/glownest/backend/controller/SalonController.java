package com.glownest.backend.controller;

import com.glownest.backend.dto.SalonRequest;
import com.glownest.backend.dto.SalonResponse;
import com.glownest.backend.service.SalonService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/vendor/salons")
public class SalonController {

    private final SalonService salonService;

    public SalonController(SalonService salonService) {
        this.salonService = salonService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SalonResponse createSalon(
            @Valid @RequestBody SalonRequest request,
            Authentication authentication) {

        return salonService.createSalon(
                authentication.getName(),
                request
        );
    }

    @GetMapping("/my-salon")
    public SalonResponse getMySalon(Authentication authentication) {

        return salonService.getMySalon(authentication.getName());
    }

    @PutMapping("/my-salon")
    public SalonResponse updateSalon(
            @Valid @RequestBody SalonRequest request,
            Authentication authentication) {

        return salonService.updateSalon(
                authentication.getName(),
                request
        );
    }
}