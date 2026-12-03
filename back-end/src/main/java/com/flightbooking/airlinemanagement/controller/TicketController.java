
package com.flightbooking.airlinemanagement.controller;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flightbooking.airlinemanagement.service.TicketService;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "http://localhost:4200")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // Get ticket details
    @GetMapping("/{bookingReference}")
    public ResponseEntity<Map<String, Object>> getTicketDetails(
            @PathVariable String bookingReference) {

        return ResponseEntity.ok(
                ticketService.getTicketDetails(bookingReference));
    }

    // Download ticket as PDF
    @GetMapping("/{bookingReference}/pdf")
    public ResponseEntity<byte[]> downloadTicketPdf(
            @PathVariable String bookingReference) throws IOException {

        byte[] pdf = ticketService.generateTicketPdf(bookingReference);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=Flyogic-Ticket-"
                                + bookingReference + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
