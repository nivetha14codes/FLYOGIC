
package com.flightbooking.airlinemanagement.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.entity.RefundEntity;
import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.repository.BookingRepository;
import com.flightbooking.airlinemanagement.repository.RefundRepository;
import com.flightbooking.airlinemanagement.repository.UserRepository;
import com.flightbooking.airlinemanagement.entity.FlightEntity;
import com.flightbooking.airlinemanagement.repository.FlightRepository;

@Service
public class RefundService {

    private final RefundRepository refundRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final FlightRepository flightRepository;
    public RefundService(
            RefundRepository refundRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository, FlightRepository flightRepository) {

        this.refundRepository = refundRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.flightRepository = flightRepository;
    }

    private UserEntity getCurrentUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            throw new AccessDeniedException("Please log in first");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new AccessDeniedException("Logged-in user not found"));
    }

    private boolean isAdmin(UserEntity user) {
        return "ADMIN".equalsIgnoreCase(user.getRole());
    }

    private BookingEntity getBooking(String bookingReference) {
        return bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));
    }

    private void verifyBookingOwner(BookingEntity booking) {
        UserEntity currentUser = getCurrentUser();

        if (!isAdmin(currentUser)
                && !booking.getUserId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "You are not allowed to access this booking's refund");
        }
    }

    // Create a refund request
    @Transactional
    public RefundEntity createRefundRequest(
            String bookingReference,
            String refundReason,
            boolean flightCancelledByAdmin) {

        BookingEntity booking = getBooking(bookingReference);
        UserEntity currentUser = getCurrentUser();

        if (flightCancelledByAdmin) {
            if (!isAdmin(currentUser)) {
                throw new AccessDeniedException("Admin access required");
            }
            if (!"CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
                throw new RuntimeException("Booking must be cancelled first");
            }
        } else {
            verifyBookingOwner(booking);
            if (!"CANCELLATION_PENDING".equalsIgnoreCase(
                    booking.getBookingStatus())) {
                throw new RuntimeException(
                        "Booking must have a pending cancellation request");
            }
        }

        List<RefundEntity> existingRefunds =
                refundRepository.findByBookingReference(bookingReference);

        if (flightCancelledByAdmin) {
            for (RefundEntity existing : existingRefunds) {
                String status = existing.getRefundStatus();

                if ("COMPLETED".equalsIgnoreCase(status)
                        || "APPROVED".equalsIgnoreCase(status)) {
                    return existing;
                }

                if ("PENDING".equalsIgnoreCase(status)) {
                    existing.setRefundAmount(booking.getTotalAmount());
                    existing.setRefundReason(refundReason);
                    existing.setRefundType("FLIGHT_CANCELLATION");
                    existing.setRefundStatus("APPROVED");
                    existing.setProcessedDate(LocalDateTime.now());
                    return refundRepository.save(existing);
                }
            }
        } else {
            boolean existingRequest = existingRefunds.stream()
                    .anyMatch(refund ->
                            "PENDING".equalsIgnoreCase(refund.getRefundStatus())
                            || "APPROVED".equalsIgnoreCase(refund.getRefundStatus())
                            || "COMPLETED".equalsIgnoreCase(refund.getRefundStatus()));

            if (existingRequest) {
                throw new RuntimeException(
                        "A refund request already exists for this booking");
            }
        }

        RefundEntity refund = new RefundEntity();
        refund.setRefundReference(
                "REF-" + UUID.randomUUID().toString()
                        .substring(0, 8).toUpperCase());
        refund.setBookingReference(bookingReference);
        refund.setRefundAmount(flightCancelledByAdmin
                ? booking.getTotalAmount()
                : booking.getTotalAmount().multiply(new BigDecimal("0.80")));
        refund.setRefundReason(refundReason);
        refund.setRefundStatus(flightCancelledByAdmin ? "APPROVED" : "PENDING");
        refund.setRefundType(flightCancelledByAdmin
                ? "FLIGHT_CANCELLATION"
                : "CUSTOMER_CANCELLATION");
        refund.setRequestDate(LocalDateTime.now());

        if (flightCancelledByAdmin) {
            refund.setProcessedDate(LocalDateTime.now());
        }

        return refundRepository.save(refund);
    }
     // Get refunds for a booking: owner or admin only
    public List<RefundEntity> getRefundsByBooking(
            String bookingReference) {

        BookingEntity booking = getBooking(bookingReference);
        verifyBookingOwner(booking);

        return refundRepository.findByBookingReference(bookingReference);
    }

    // Get all refund requests: admin only
    public List<RefundEntity> getAllRefundRequests() {
        UserEntity currentUser = getCurrentUser();

        if (!isAdmin(currentUser)) {
            throw new AccessDeniedException("Admin access required");
        }

        return refundRepository.findAll();
    }

  
 // Approve refund: admin only
    @Transactional
    public RefundEntity approveRefund(String refundReference) {
        requireAdmin();

        RefundEntity refund = refundRepository
                .findByRefundReference(refundReference)
                .orElseThrow(() ->
                        new RuntimeException("Refund request not found"));

        if (!"PENDING".equalsIgnoreCase(refund.getRefundStatus())) {
            throw new RuntimeException("Only pending refunds can be approved");
        }

        BookingEntity booking = getBooking(refund.getBookingReference());

        if ("CUSTOMER_CANCELLATION".equalsIgnoreCase(
                refund.getRefundType())) {

            String bookingStatus = booking.getBookingStatus();

            if (!"CANCELLATION_PENDING".equalsIgnoreCase(bookingStatus)
                    && !"CANCELLED".equalsIgnoreCase(bookingStatus)) {
                throw new RuntimeException(
                        "Booking is not eligible for refund approval");
            }

            // Cancel booking only if cancellation is still pending.
            if ("CANCELLATION_PENDING".equalsIgnoreCase(bookingStatus)) {
                booking.setBookingStatus("CANCELLED");
                bookingRepository.save(booking);

                FlightEntity flight = flightRepository
                        .findById(booking.getFlightId())
                        .orElseThrow(() ->
                                new RuntimeException("Flight not found"));

                // Release seat only if flight is not cancelled.
                if (!"CANCELLED".equalsIgnoreCase(flight.getStatus())) {
                    flight.setAvailableseats(
                            flight.getAvailableseats() + 1);
                    flightRepository.save(flight);
                }
            }
        }

        refund.setRefundStatus("APPROVED");
        refund.setProcessedDate(LocalDateTime.now());

        return refundRepository.save(refund);
    }
 // Reject refund: admin only
    @Transactional
    public RefundEntity rejectRefund(String refundReference) {
        requireAdmin();

        RefundEntity refund = refundRepository
                .findByRefundReference(refundReference)
                .orElseThrow(() ->
                        new RuntimeException("Refund request not found"));

        if (!"PENDING".equalsIgnoreCase(refund.getRefundStatus())) {
            throw new RuntimeException(
                    "Only pending refunds can be rejected");
        }

        BookingEntity booking = getBooking(refund.getBookingReference());

        if ("CUSTOMER_CANCELLATION".equalsIgnoreCase(
                refund.getRefundType())) {

            if (!"CANCELLATION_PENDING".equalsIgnoreCase(
                    booking.getBookingStatus())) {
                throw new RuntimeException(
                        "Booking does not have a pending cancellation request");
            }

            // Restore the booking because the admin rejected cancellation.
            booking.setBookingStatus("CONFIRMED");
            bookingRepository.save(booking);
        }

        refund.setRefundStatus("REJECTED");
        refund.setProcessedDate(LocalDateTime.now());

        return refundRepository.save(refund);
    }
    private void requireAdmin() {
        if (!isAdmin(getCurrentUser())) {
            throw new AccessDeniedException("Admin access required");
        }
    }
}
