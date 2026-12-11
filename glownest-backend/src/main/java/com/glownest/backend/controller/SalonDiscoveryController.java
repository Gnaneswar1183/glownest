package com.glownest.backend.controller;

import com.glownest.backend.dto.PublicSalonResponse;
import com.glownest.backend.dto.PublicServiceResponse;
import com.glownest.backend.service.SalonDiscoveryService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/salons")
public class SalonDiscoveryController {

    private final SalonDiscoveryService discoveryService;

    public SalonDiscoveryController(
            SalonDiscoveryService discoveryService) {

        this.discoveryService = discoveryService;
    }

    @GetMapping
    public Page<PublicSalonResponse> searchSalons(

            @RequestParam(required = false) String city,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String service,

            @PageableDefault(
                    size = 10,
                    sort = "name",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable) {

        return discoveryService.searchSalons(
                city,
                name,
                category,
                service,
                pageable
        );
    }

    @GetMapping("/{salonId}")
    public PublicSalonResponse getSalon(
            @PathVariable Long salonId) {

        return discoveryService.getSalon(salonId);
    }

    @GetMapping("/{salonId}/services")
    public List<PublicServiceResponse> getSalonServices(
            @PathVariable Long salonId) {

        return discoveryService.getSalonServices(salonId);
    }
}