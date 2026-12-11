package com.glownest.backend.booking.repository;

import com.glownest.backend.booking.entity.Booking;
import com.glownest.backend.booking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Collection;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomer_EmailOrderByBookingDateDescStartTimeAsc(String email);

    List<Booking> findBySalon_Vendor_EmailOrderByBookingDateDescStartTimeAsc(String email);

    Optional<Booking> findByIdAndCustomer_Email(Long id, String email);

    Optional<Booking> findByIdAndSalon_Vendor_Email(Long id, String email);

    @Query("""
        SELECT COUNT(b) > 0 FROM Booking b
        WHERE b.salon.id = :salonId
        AND b.bookingDate = :date
        AND b.status IN :statuses
        AND b.startTime < :endTime
        AND b.endTime > :startTime
    """)
    boolean existsOverlappingBooking(
            @Param("salonId") Long salonId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("statuses") Collection<BookingStatus> statuses
    );
}