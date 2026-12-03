
package com.flightbooking.airlinemanagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.flightbooking.airlinemanagement.entity.RefundEntity;

public interface RefundRepository extends JpaRepository<RefundEntity, Long> {

    Optional<RefundEntity> findByRefundReference(String refundReference);

    List<RefundEntity> findByBookingReference(String bookingReference);

    List<RefundEntity> findByRefundStatus(String refundStatus);
}
