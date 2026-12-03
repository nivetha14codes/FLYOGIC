
package com.flightbooking.airlinemanagement.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.entity.PaymentEntity;
import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.repository.BookingRepository;
import com.flightbooking.airlinemanagement.repository.PaymentRepository;
import com.flightbooking.airlinemanagement.repository.UserRepository;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository) {

        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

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

    private BookingEntity getOwnedBooking(String bookingReference) {

        UserEntity currentUser = getCurrentUser();

        BookingEntity booking = bookingRepository
                .findByBookingReference(bookingReference)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (!booking.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException(
                    "You are not authorized to access this booking");
        }

        return booking;
    }

    @Transactional
    public PaymentEntity makeDemoPayment(
            String bookingReference,
            String paymentMethod) {

        BookingEntity booking = getOwnedBooking(bookingReference);

        if (!"PENDING".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new RuntimeException(
                    "Only pending bookings can be paid");
        }

        if (paymentMethod == null || paymentMethod.isBlank()) {
            throw new RuntimeException(
                    "Payment method is required");
        }

        if (!paymentRepository
                .findByBookingReference(bookingReference).isEmpty()) {
            throw new RuntimeException(
                    "A payment already exists for this booking");
        }

        PaymentEntity payment = new PaymentEntity();

        payment.setTransactionReference(
                "TXN-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase());

        payment.setBookingReference(bookingReference);
        payment.setAmount(booking.getTotalAmount());
        payment.setPaymentMethod(paymentMethod);
        payment.setPaymentStatus("SUCCESS");
        payment.setPaymentDate(LocalDateTime.now());

        PaymentEntity savedPayment = paymentRepository.save(payment);

        booking.setBookingStatus("CONFIRMED");
        bookingRepository.save(booking);

        return savedPayment;
    }

    public List<PaymentEntity> getPaymentsByBookingReference(
            String bookingReference) {

        getOwnedBooking(bookingReference);

        return paymentRepository.findByBookingReference(
                bookingReference);
    }
}
