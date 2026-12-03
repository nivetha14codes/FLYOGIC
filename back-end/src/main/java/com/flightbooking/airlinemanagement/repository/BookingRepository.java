
package com.flightbooking.airlinemanagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.flightbooking.airlinemanagement.entity.BookingEntity;

@Repository
public interface BookingRepository
        extends JpaRepository<BookingEntity, Long> {

    List<BookingEntity> findByUserId(Long userId);

    Optional<BookingEntity> findByBookingReference(
            String bookingReference);

    List<BookingEntity> findByFlightId(Long flightId);

    // Check whether the seat is already reserved for this flight
    boolean existsByFlightIdAndSeatNumberAndBookingStatusIn(
            Long flightId,
            String seatNumber,
            List<String> bookingStatuses);
}
