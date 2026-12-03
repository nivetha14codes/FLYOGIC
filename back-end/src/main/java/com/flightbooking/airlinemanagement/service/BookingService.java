
package com.flightbooking.airlinemanagement.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.entity.FlightEntity;
import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.repository.BookingRepository;
import com.flightbooking.airlinemanagement.repository.FlightRepository;
import com.flightbooking.airlinemanagement.repository.UserRepository;

@Service
public class BookingService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final RefundService refundService;

    public BookingService(
            BookingRepository bookingRepository,
            RefundService refundService,
            UserRepository userRepository,
            FlightRepository flightRepository) {

        this.bookingRepository = bookingRepository;
        this.refundService = refundService;
        this.userRepository = userRepository;
        this.flightRepository = flightRepository;
    }

    // Get currently logged-in user
    private UserEntity getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            throw new RuntimeException("Please login first");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("Logged-in user not found"));
    }

    // Create booking
    @Transactional
    public BookingEntity createBooking(BookingEntity booking) {

        UserEntity currentUser = getCurrentUser();

        if (booking.getFlightId() == null) {
            throw new RuntimeException("Flight ID is required");
        }

        FlightEntity flight = flightRepository
                .findById(booking.getFlightId())
                .orElseThrow(() ->
                        new RuntimeException("Flight not found"));

        if ("CANCELLED".equalsIgnoreCase(flight.getStatus())) {
            throw new RuntimeException(
                    "Cannot book a cancelled flight");
        }

        if (flight.getAvailableseats() <= 0) {
            throw new RuntimeException("No seats available");
        }

        if (booking.getPassengerName() == null
                || booking.getPassengerName().isBlank()) {
            throw new RuntimeException("Passenger name is required");
        }

        if (booking.getPassengerEmail() == null
                || booking.getPassengerEmail().isBlank()) {
            throw new RuntimeException("Passenger email is required");
        }

        if (booking.getSeatNumber() == null
                || booking.getSeatNumber().isBlank()) {
            throw new RuntimeException("Seat number is required");
        }

        // Prevent duplicate seat reservations for the same flight
        boolean seatAlreadyReserved =
                bookingRepository
                        .existsByFlightIdAndSeatNumberAndBookingStatusIn(
                                booking.getFlightId(),
                                booking.getSeatNumber(),
                                List.of("PENDING", "CONFIRMED", "CANCELLATION_PENDING")   );

        if (seatAlreadyReserved) {
            throw new RuntimeException(
                    "This seat is already reserved. Please select another seat.");
        }

        // Use trusted backend values, not client-supplied values
        booking.setId(null);
        booking.setUserId(currentUser.getId());
        booking.setTotalAmount(flight.getPrice());

        booking.setBookingReference(
                "FLY-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase());

        booking.setBookingStatus("PENDING");
        booking.setBookingDate(LocalDateTime.now());

        BookingEntity savedBooking = bookingRepository.save(booking);

        // Reserve one available seat
        flight.setAvailableseats(flight.getAvailableseats() - 1);
        flightRepository.save(flight);

        return savedBooking;
    }

    // Get bookings by user ID
    public List<BookingEntity> getBookingsByUserId(Long userId) {

        UserEntity currentUser = getCurrentUser();

        if (!currentUser.getId().equals(userId)) {
            throw new RuntimeException(
                    "You are not allowed to view these bookings");
        }

        return bookingRepository.findByUserId(currentUser.getId());
    }
 // Get all bookings for Admin
    public List<BookingEntity> getAllBookings() {
        return bookingRepository.findAll();
    }
    // Get booking by reference
    public BookingEntity getBookingByReference(String reference) {

        UserEntity currentUser = getCurrentUser();

        BookingEntity booking = bookingRepository
                .findByBookingReference(reference)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (!booking.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException(
                    "You are not allowed to access this booking");
        }

        return booking;
    }

    // Get ticket details for confirmed bookings
    public Map<String, Object> getTicketDetails(String reference) {

        BookingEntity booking = getBookingByReference(reference);

        if (!"CONFIRMED".equalsIgnoreCase(
                booking.getBookingStatus())) {
            throw new RuntimeException(
                    "Ticket is available only for confirmed bookings");
        }

        FlightEntity flight = flightRepository
                .findById(booking.getFlightId())
                .orElseThrow(() ->
                        new RuntimeException("Flight not found"));

        Map<String, Object> ticket = new java.util.HashMap<>();

        ticket.put("bookingReference", booking.getBookingReference());
        ticket.put("passengerName", booking.getPassengerName());
        ticket.put("passengerEmail", booking.getPassengerEmail());
        ticket.put("seatNumber", booking.getSeatNumber());
        ticket.put("totalAmount", booking.getTotalAmount());
        ticket.put("bookingStatus", booking.getBookingStatus());
        ticket.put("bookingDate", booking.getBookingDate());

        ticket.put("flightNumber", flight.getFlightNumber());
        ticket.put("airlineName", flight.getAirlineName());
        ticket.put("source", flight.getSource());
        ticket.put("destination", flight.getDestination());
        ticket.put("departureTime", flight.getDepartureTime());
        ticket.put("arrivalTime", flight.getArrivalTime());

        return ticket;
    }

public Map<String, Object> verifyTicket(String reference) {

    BookingEntity booking = bookingRepository
            .findByBookingReference(reference)
            .orElseThrow(() ->
                    new RuntimeException("Invalid booking reference"));

    Map<String, Object> result = new java.util.HashMap<>();

    boolean valid = "CONFIRMED".equalsIgnoreCase(
            booking.getBookingStatus());

    result.put("valid", valid);
    result.put("bookingReference", booking.getBookingReference());
    result.put("bookingStatus", booking.getBookingStatus());
    result.put("message", valid
            ? "Ticket verified successfully"
            : "Ticket is not valid for travel");

    return result;
}


 // Confirm booking after successful payment
    @Transactional
    public BookingEntity confirmBooking(String reference) {

        BookingEntity booking = getBookingByReference(reference);

        if (!"PENDING".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new RuntimeException(
                    "Only pending bookings can be confirmed");
        }

        booking.setBookingStatus("CONFIRMED");

        return bookingRepository.save(booking);
    }
 // Submit cancellation request and create refund request
    @Transactional
    public BookingEntity cancelBooking(
            String reference,
            String cancellationReason) {

        BookingEntity booking = getBookingByReference(reference);

        if (!"CONFIRMED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new RuntimeException(
                    "Only confirmed bookings can request cancellation");
        }

        if (cancellationReason == null || cancellationReason.isBlank()) {
            throw new RuntimeException(
                    "Cancellation reason is required");
        }

        // Mark the booking as awaiting admin approval
        booking.setBookingStatus("CANCELLATION_PENDING");
        BookingEntity pendingBooking = bookingRepository.save(booking);

        // Create the refund request with the customer's selected reason
        refundService.createRefundRequest(
                reference,
                cancellationReason,
                false);

        // Do not release the seat yet.
        // The seat will be released only after admin approval.
        return pendingBooking;
    }
   }
