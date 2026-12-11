package com.glownest.backend.booking.service;

import com.glownest.backend.booking.dto.BookingRequest;
import com.glownest.backend.booking.dto.BookingResponse;
import com.glownest.backend.booking.entity.Booking;
import com.glownest.backend.booking.entity.BookingStatus;
import com.glownest.backend.booking.repository.BookingRepository;
import com.glownest.backend.entity.Salon;
import com.glownest.backend.entity.SalonOffering;
import com.glownest.backend.entity.User;
import com.glownest.backend.repository.SalonOfferingRepository;
import com.glownest.backend.repository.SalonRepository;
import com.glownest.backend.repository.UserRepository;

import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SalonRepository salonRepository;
    private final SalonOfferingRepository offeringRepository;
    private final UserRepository userRepository;

    public BookingService(
            BookingRepository bookingRepository,
            SalonRepository salonRepository,
            SalonOfferingRepository offeringRepository,
            UserRepository userRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.salonRepository = salonRepository;
        this.offeringRepository = offeringRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse createBooking(String email, BookingRequest request) {

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Salon salon = salonRepository.findActiveByIdForUpdate(request.salonId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Salon not found"));

        SalonOffering offering = offeringRepository
                .findByIdAndSalon_IdAndActiveTrue(
                        request.serviceId(),
                        salon.getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Service not found"
                ));

        LocalDate date = request.bookingDate();
        LocalTime start = request.startTime();
        LocalTime end = start.plusMinutes(offering.getDurationMinutes());

        // Validate booking date
        if (date.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking date cannot be in the past"
            );
        }

        // Validate booking time
        if (date.equals(LocalDate.now())
                && !start.isAfter(LocalTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking time must be in the future"
            );
        }

        // Validate salon working hours
        if (start.isBefore(salon.getOpeningTime())
                || end.isAfter(salon.getClosingTime())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking is outside salon working hours"
            );
        }

        // Check overlapping appointments
        boolean conflict = bookingRepository.existsOverlappingBooking(
                salon.getId(),
                date,
                start,
                end,
                List.of(
                        BookingStatus.PENDING,
                        BookingStatus.ACCEPTED
                )
        );

        if (conflict) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This time slot is already booked"
            );
        }

        // Create booking
        Booking booking = new Booking();

        booking.setCustomer(customer);
        booking.setSalon(salon);
        booking.setServiceOffering(offering);
        booking.setBookingDate(date);
        booking.setStartTime(start);
        booking.setEndTime(end);
        booking.setPriceAtBooking(offering.getPrice());
        booking.setStatus(BookingStatus.PENDING);

        return mapToResponse(bookingRepository.save(booking));
    }

    public List<BookingResponse> getCustomerBookings(String email) {

        return bookingRepository
                .findByCustomer_EmailOrderByBookingDateDescStartTimeAsc(email)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<BookingResponse> getVendorBookings(String email) {

        return bookingRepository
                .findBySalon_Vendor_EmailOrderByBookingDateDescStartTimeAsc(email)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String email) {

        Booking booking = bookingRepository.findByIdAndCustomer_Email(id, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (booking.getStatus() != BookingStatus.PENDING
                && booking.getStatus() != BookingStatus.ACCEPTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking cannot be cancelled"
            );
        }

        if (LocalDateTime.now().isAfter(
                LocalDateTime.of(
                        booking.getBookingDate(),
                        booking.getStartTime()
                ))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Past or ongoing bookings cannot be cancelled"
            );
        }

        booking.setStatus(BookingStatus.CANCELLED);

        return mapToResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse acceptBooking(Long id, String email) {

        return updateBookingStatus(
                id, email, BookingStatus.ACCEPTED
        );
    }

    @Transactional
    public BookingResponse rejectBooking(Long id, String email) {

        return updateBookingStatus(
                id, email, BookingStatus.REJECTED
        );
    }

    private BookingResponse updateBookingStatus(
            Long id,
            String email,
            BookingStatus status
    ) {

        Booking booking = bookingRepository
                .findByIdAndSalon_Vendor_Email(id, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (booking.getStatus() != BookingStatus.PENDING) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending bookings can be updated"
            );
        }

        booking.setStatus(status);

        return mapToResponse(bookingRepository.save(booking));
    }

    private BookingResponse mapToResponse(Booking booking) {

        return new BookingResponse(
                booking.getId(),
                booking.getCustomer().getFullName(),
                booking.getCustomer().getEmail(),
                booking.getSalon().getName(),
                booking.getServiceOffering().getName(),
                booking.getBookingDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getPriceAtBooking(),
                booking.getStatus(),
                booking.getCreatedAt()
        );
    }
}