package com.glownest.backend.service;

import com.glownest.backend.dto.SalonOfferingRequest;
import com.glownest.backend.dto.SalonOfferingResponse;
import com.glownest.backend.entity.Salon;
import com.glownest.backend.entity.SalonOffering;
import com.glownest.backend.repository.SalonOfferingRepository;
import com.glownest.backend.repository.SalonRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SalonOfferingService {

    private final SalonOfferingRepository offeringRepository;
    private final SalonRepository salonRepository;

    public SalonOfferingService(
            SalonOfferingRepository offeringRepository,
            SalonRepository salonRepository) {

        this.offeringRepository = offeringRepository;
        this.salonRepository = salonRepository;
    }

    @Transactional
    public SalonOfferingResponse createService(
            String email,
            SalonOfferingRequest request) {

        Salon salon = getSalon(email);

        SalonOffering offering = new SalonOffering();

        offering.setName(request.name());
        offering.setDescription(request.description());
        offering.setPrice(request.price());
        offering.setDurationMinutes(request.durationMinutes());
        offering.setCategory(request.category());
        offering.setSalon(salon);

        SalonOffering saved = offeringRepository.save(offering);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<SalonOfferingResponse> getMyServices(String email) {

        Salon salon = getSalon(email);

        return offeringRepository.findBySalon_Id(salon.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public SalonOfferingResponse updateService(
            String email,
            Long serviceId,
            SalonOfferingRequest request) {

        SalonOffering offering = getOwnedService(email, serviceId);

        offering.setName(request.name());
        offering.setDescription(request.description());
        offering.setPrice(request.price());
        offering.setDurationMinutes(request.durationMinutes());
        offering.setCategory(request.category());

        SalonOffering updated = offeringRepository.save(offering);

        return mapToResponse(updated);
    }

    @Transactional
    public void deleteService(String email, Long serviceId) {

        SalonOffering offering = getOwnedService(email, serviceId);

        offeringRepository.delete(offering);
    }

    private Salon getSalon(String email) {

        return salonRepository.findByVendor_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found. Please create your salon first."
                ));
    }

    private SalonOffering getOwnedService(
            String email,
            Long serviceId) {

        return offeringRepository
                .findByIdAndSalon_Vendor_Email(serviceId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Service not found"
                ));
    }

    private SalonOfferingResponse mapToResponse(
            SalonOffering offering) {

        return new SalonOfferingResponse(
                offering.getId(),
                offering.getName(),
                offering.getDescription(),
                offering.getPrice(),
                offering.getDurationMinutes(),
                offering.getCategory(),
                offering.isActive(),
                offering.getSalon().getId()
        );
    }
}