package com.glownest.backend.controller;

import com.glownest.backend.dto.SalonOfferingRequest;
import com.glownest.backend.dto.SalonOfferingResponse;
import com.glownest.backend.service.SalonOfferingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/vendor/services")
public class SalonOfferingController {

    private final SalonOfferingService offeringService;

    public SalonOfferingController(
            SalonOfferingService offeringService) {

        this.offeringService = offeringService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SalonOfferingResponse createService(
            @Valid @RequestBody SalonOfferingRequest request,
            Authentication authentication) {

        return offeringService.createService(
                authentication.getName(),
                request
        );
    }

    @GetMapping
    public List<SalonOfferingResponse> getMyServices(
            Authentication authentication) {

        return offeringService.getMyServices(
                authentication.getName()
        );
    }

    @PutMapping("/{serviceId}")
    public SalonOfferingResponse updateService(
            @PathVariable Long serviceId,
            @Valid @RequestBody SalonOfferingRequest request,
            Authentication authentication) {

        return offeringService.updateService(
                authentication.getName(),
                serviceId,
                request
        );
    }

    @DeleteMapping("/{serviceId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(
            @PathVariable Long serviceId,
            Authentication authentication) {

        offeringService.deleteService(
                authentication.getName(),
                serviceId
        );
    }
}