
package com.flightbooking.airlinemanagement.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.flightbooking.airlinemanagement.entity.FlightEntity;
import com.flightbooking.airlinemanagement.service.FlightService;

@RestController
@RequestMapping("/api/flights")
@CrossOrigin(origins = {"http://localhost:4300", "http://localhost:4200"})
public class FlightController {

    @Autowired
    private FlightService flightService;

    // Get all flights
    @GetMapping
    public List<FlightEntity> getAllFlights() {
        return flightService.getAllFlights();
    }

    // Get flight by ID
    @GetMapping("/{id}")
    public ResponseEntity<FlightEntity> getFlightById(
            @PathVariable Long id) {

        FlightEntity flight = flightService.getFlightById(id);

        if (flight == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(flight);
    }

    // Add flight - Admin only
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public FlightEntity addFlight(
            @RequestBody FlightEntity flight) {

        return flightService.addFlight(flight);
    }

    // Update flight - Admin only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<FlightEntity> updateFlight(
            @PathVariable Long id,
            @RequestBody FlightEntity updatedFlight) {

        FlightEntity flight =
                flightService.updateFlight(id, updatedFlight);

        if (flight == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(flight);
    }

    // Delete flight - Admin only
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFlight(
            @PathVariable Long id) {

        if (flightService.getFlightById(id) == null) {
            return ResponseEntity.notFound().build();
        }

        flightService.deleteFlight(id);

        return ResponseEntity.noContent().build();
    }

    // Cancel flight and process affected bookings - Admin only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/cancel")
    public ResponseEntity<FlightEntity> cancelFlight(
            @PathVariable Long id) {

        FlightEntity flight = flightService.getFlightById(id);

        if (flight == null) {
            return ResponseEntity.notFound().build();
        }

        FlightEntity cancelledFlight =
                flightService.cancelFlight(id);

        return ResponseEntity.ok(cancelledFlight);
    }

    // Search flights by source and destination
    @GetMapping("/search")
    public List<FlightEntity> searchFlights(
            @RequestParam String source,
            @RequestParam String destination) {

        return flightService.searchFlights(source, destination);
    }
}
