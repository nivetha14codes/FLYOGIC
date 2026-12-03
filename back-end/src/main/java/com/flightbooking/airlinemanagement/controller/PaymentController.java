
package com.flightbooking.airlinemanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flightbooking.airlinemanagement.entity.PaymentEntity;
import com.flightbooking.airlinemanagement.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:4200")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/demo")
    public ResponseEntity<PaymentEntity> makeDemoPayment(
            @RequestBody Map<String, String> request) {

        PaymentEntity payment = paymentService.makeDemoPayment(
                request.get("bookingReference"),
                request.get("paymentMethod")
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(payment);
    }

    @GetMapping("/booking/{bookingReference}")
    public ResponseEntity<List<PaymentEntity>> getPaymentsByBooking(
            @PathVariable String bookingReference) {

        return ResponseEntity.ok(
                paymentService.getPaymentsByBookingReference(
                        bookingReference));
    }
}
