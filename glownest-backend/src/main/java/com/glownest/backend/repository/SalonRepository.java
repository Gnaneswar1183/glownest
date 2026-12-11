package com.glownest.backend.repository;

import com.glownest.backend.entity.Salon;
import com.glownest.backend.entity.SalonOffering;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface SalonRepository extends JpaRepository<Salon, Long> {

    Optional<Salon> findByVendor_Email(String email);

    boolean existsByVendor_Id(Long vendorId);

    @Query("""
            SELECT s FROM Salon s
            WHERE s.active = true
            AND (:city IS NULL OR LOWER(s.city) = LOWER(CAST(:city AS String)))
            AND (:name IS NULL OR LOWER(s.name) LIKE LOWER(CONCAT('%', CAST(:name AS String), '%')))
            AND (:category IS NULL OR LOWER(s.category) = LOWER(CAST(:category AS String)))
            AND (:service IS NULL OR EXISTS (
                SELECT o FROM SalonOffering o
                WHERE o.salon = s
                AND o.active = true
                AND (
                    LOWER(o.category) LIKE LOWER(CONCAT('%', CAST(:service AS String), '%'))
                    OR LOWER(o.name) LIKE LOWER(CONCAT('%', CAST(:service AS String), '%'))
                )
            ))
            """)
    Page<Salon> searchSalons(
            @Param("city") String city,
            @Param("name") String name,
            @Param("category") String category,
            @Param("service") String service,
            Pageable pageable
    );
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Salon s WHERE s.id = :id AND s.active = true")
    Optional<Salon> findActiveByIdForUpdate(@Param("id") Long id);
    Optional<Salon> findByIdAndActiveTrue(Long id);

}