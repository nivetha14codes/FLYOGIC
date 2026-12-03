package com.flightbooking.airlinemanagement.repository;



import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.flightbooking.airlinemanagement.entity.PaymentEntity;

public interface PaymentRepository
        extends JpaRepository<PaymentEntity, Long> {

    Optional<PaymentEntity> findByTransactionReference(
            String transactionReference);

    List<PaymentEntity> findByBookingReference(
            String bookingReference);
}
