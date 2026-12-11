package com.glownest.backend.service;

import com.glownest.backend.dto.PublicSalonResponse;
import com.glownest.backend.dto.PublicServiceResponse;
import com.glownest.backend.entity.Salon;
import com.glownest.backend.entity.SalonOffering;
import com.glownest.backend.repository.SalonOfferingRepository;
import com.glownest.backend.repository.SalonRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SalonDiscoveryService {

    private final SalonRepository salonRepository;
    private final SalonOfferingRepository offeringRepository;

    public SalonDiscoveryService(
            SalonRepository salonRepository,
            SalonOfferingRepository offeringRepository) {

        this.salonRepository = salonRepository;
        this.offeringRepository = offeringRepository;
    }

    @Transactional(readOnly = true)
    public Page<PublicSalonResponse> searchSalons(
            String city,
            String name,
            String category,
            String service,
            Pageable pageable) {

        Page<Salon> salons = salonRepository.searchSalons(
                normalize(city),
                normalize(name),
                normalize(category),
                normalize(service),
                pageable
        );

        return salons.map(this::mapSalon);
    }

    @Transactional(readOnly = true)
    public PublicSalonResponse getSalon(Long salonId) {

        Salon salon = salonRepository.findByIdAndActiveTrue(salonId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found"
                ));

        return mapSalon(salon);
    }

    @Transactional(readOnly = true)
    public List<PublicServiceResponse> getSalonServices(Long salonId) {

        Salon salon = salonRepository.findByIdAndActiveTrue(salonId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found"
                ));

        List<SalonOffering> services =
                offeringRepository.findBySalon_IdAndActiveTrue(salon.getId());

        return services.stream()
                .map(this::mapService)
                .toList();
    }

    private String normalize(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private PublicSalonResponse mapSalon(Salon salon) {

        return new PublicSalonResponse(
                salon.getId(),
                salon.getName(),
                salon.getDescription(),
                salon.getAddress(),
                salon.getCity(),
                salon.getPhone(),
                salon.getCategory(),
                salon.getOpeningTime(),
                salon.getClosingTime(),
                salon.getImageUrl()
        );
    }

    private PublicServiceResponse mapService(SalonOffering service) {

        return new PublicServiceResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getPrice(),
                service.getDurationMinutes(),
                service.getCategory()
        );
    }
}