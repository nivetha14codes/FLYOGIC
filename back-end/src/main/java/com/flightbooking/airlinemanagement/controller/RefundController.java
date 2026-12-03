
package com.flightbooking.airlinemanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flightbooking.airlinemanagement.entity.RefundEntity;
import com.flightbooking.airlinemanagement.service.RefundService;

@RestController
@RequestMapping("/api/refunds")
@CrossOrigin(origins = "http://localhost:4200")
public class RefundController {

    private final RefundService refundService;

    public RefundController(RefundService refundService) {
        this.refundService = refundService;
    }

    // Customer: request a refund for their own cancelled booking
    @PostMapping("/request")
    public ResponseEntity<RefundEntity> createRefundRequest(
            @RequestBody Map<String, Object> request) {

        String bookingReference =
                (String) request.get("bookingReference");

        String refundReason =
                (String) request.get("refundReason");

        RefundEntity refund = refundService.createRefundRequest(
                bookingReference,
                refundReason,
                false);

        return ResponseEntity.ok(refund);
    }

    // Booking owner or admin: view refunds for one booking
    @GetMapping("/booking/{bookingReference}")
    public ResponseEntity<List<RefundEntity>> getRefundsByBooking(
            @PathVariable String bookingReference) {

        return ResponseEntity.ok(
                refundService.getRefundsByBooking(bookingReference));
    }

    // Admin: view all refund requests
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<RefundEntity>> getAllRefundRequests() {

        return ResponseEntity.ok(
                refundService.getAllRefundRequests());
    }

    // Admin: approve refund
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{refundReference}/approve")
    public ResponseEntity<RefundEntity> approveRefund(
            @PathVariable String refundReference) {

        return ResponseEntity.ok(
                refundService.approveRefund(refundReference));
    }

    // Admin: reject refund
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{refundReference}/reject")
    public ResponseEntity<RefundEntity> rejectRefund(
            @PathVariable String refundReference) {

        return ResponseEntity.ok(
                refundService.rejectRefund(refundReference));
    }
}
