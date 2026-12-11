package com.glownest.backend.repository;

import com.glownest.backend.entity.SalonOffering;
import com.glownest.backend.service.SalonOfferingService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SalonOfferingRepository
        extends JpaRepository<SalonOffering, Long> {

    List<SalonOffering> findBySalon_Id(Long salonId);

    List<SalonOffering> findBySalon_IdAndActiveTrue(Long salonId);

    Optional<SalonOffering> findByIdAndSalon_Vendor_Email(
            Long id,
            String email
    );
    Optional<SalonOffering> findByIdAndSalon_IdAndActiveTrue(
            Long id,
            Long salonId
    );
}