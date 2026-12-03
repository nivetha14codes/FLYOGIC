
package com.flightbooking.airlinemanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:4200")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create a new booking
    @PostMapping
    public ResponseEntity<BookingEntity> createBooking(
            @RequestBody BookingEntity booking) {

        BookingEntity savedBooking =
                bookingService.createBooking(booking);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedBooking);
    }

    // Get bookings for a specific user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BookingEntity>> getBookingsByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                bookingService.getBookingsByUserId(userId));
    }

    // Get all bookings (Admin only)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingEntity>> getAllBookings() {

        return ResponseEntity.ok(
                bookingService.getAllBookings());
    }

    // Get booking by reference
    @GetMapping("/{reference}")
    public ResponseEntity<BookingEntity> getBookingByReference(
            @PathVariable String reference) {

        return ResponseEntity.ok(
                bookingService.getBookingByReference(reference));
    }

    // Get ticket details
    @GetMapping("/{reference}/ticket")
    public ResponseEntity<Map<String, Object>> getTicketDetails(
            @PathVariable String reference) {

        return ResponseEntity.ok(
                bookingService.getTicketDetails(reference));
    }

    // Verify ticket
    @GetMapping("/{reference}/verify")
    public ResponseEntity<Map<String, Object>> verifyTicket(
            @PathVariable String reference) {

        return ResponseEntity.ok(
                bookingService.verifyTicket(reference));
    }

    // Confirm booking after payment
    @PutMapping("/{reference}/confirm")
    public ResponseEntity<BookingEntity> confirmBooking(
            @PathVariable String reference) {

        return ResponseEntity.ok(
                bookingService.confirmBooking(reference));
    }

    // Request booking cancellation
    @PutMapping("/{reference}/cancel")
    public ResponseEntity<BookingEntity> cancelBooking(
            @PathVariable String reference,
            @RequestBody Map<String, String> request) {

        String cancellationReason =
                request.get("cancellationReason");

        BookingEntity booking =
                bookingService.cancelBooking(
                        reference, cancellationReason);

        return ResponseEntity.ok(booking);
    }
}
