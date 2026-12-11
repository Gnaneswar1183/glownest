package com.glownest.backend.service;

import com.glownest.backend.dto.SalonRequest;
import com.glownest.backend.dto.SalonResponse;
import com.glownest.backend.entity.Salon;
import com.glownest.backend.entity.User;
import com.glownest.backend.entity.UserRole;
import com.glownest.backend.repository.SalonRepository;
import com.glownest.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SalonService {

    private final SalonRepository salonRepository;
    private final UserRepository userRepository;

    public SalonService(
            SalonRepository salonRepository,
            UserRepository userRepository) {
        this.salonRepository = salonRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SalonResponse createSalon(String email, SalonRequest request) {

        User vendor = getVendor(email);

        if (salonRepository.existsByVendor_Id(vendor.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You already have a registered salon"
            );
        }

        Salon salon = new Salon();

        salon.setName(request.name());
        salon.setDescription(request.description());
        salon.setAddress(request.address());
        salon.setCity(request.city());
        salon.setPhone(request.phone());
        salon.setCategory(request.category());
        salon.setOpeningTime(request.openingTime());
        salon.setClosingTime(request.closingTime());
        salon.setVendor(vendor);

        return mapToResponse(salonRepository.save(salon));
    }

    public SalonResponse getMySalon(String email) {

        Salon salon = salonRepository.findByVendor_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found"
                ));

        return mapToResponse(salon);
    }

    @Transactional
    public SalonResponse updateSalon(
            String email,
            SalonRequest request) {

        Salon salon = salonRepository.findByVendor_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Salon not found"
                ));

        salon.setName(request.name());
        salon.setDescription(request.description());
        salon.setAddress(request.address());
        salon.setCity(request.city());
        salon.setPhone(request.phone());
        salon.setCategory(request.category());
        salon.setOpeningTime(request.openingTime());
        salon.setClosingTime(request.closingTime());

        return mapToResponse(salonRepository.save(salon));
    }

    private User getVendor(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (user.getRole() != UserRole.VENDOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only vendors can manage salons"
            );
        }

        return user;
    }

    private SalonResponse mapToResponse(Salon salon) {

        return new SalonResponse(
                salon.getId(),
                salon.getName(),
                salon.getDescription(),
                salon.getAddress(),
                salon.getCity(),
                salon.getPhone(),
                salon.getCategory(),
                salon.getOpeningTime(),
                salon.getClosingTime(),
                salon.isActive(),
                salon.getVendor().getEmail(),
                salon.getImageUrl()
        );
    }
}