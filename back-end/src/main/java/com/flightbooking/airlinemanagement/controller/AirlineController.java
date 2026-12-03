package com.flightbooking.airlinemanagement.controller;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.flightbooking.airlinemanagement.entity.AirlineEntity;
import com.flightbooking.airlinemanagement.service.AirlineService;
@RestController
@RequestMapping("/api/airlines")
@CrossOrigin(origins = {
        "http://localhost:4200",
        "http://localhost:4300"
})

public class AirlineController {
	 private final AirlineService airlineService;

	    public AirlineController(AirlineService airlineService) {
	        this.airlineService = airlineService;
	    }

	    // Add airline
	    @PostMapping
	    @PreAuthorize("hasRole('ADMIN')")
	    public ResponseEntity<AirlineEntity> addAirline(
	            @RequestBody AirlineEntity airline) {

	        return ResponseEntity.status(HttpStatus.CREATED)
	                .body(airlineService.addAirline(airline));
	    }

	    // View all airlines
	    @GetMapping
	    public ResponseEntity<List<AirlineEntity>> getAllAirlines() {
	        return ResponseEntity.ok(airlineService.getAllAirlines());
	    }

	    // View airline by ID
	    @GetMapping("/{id}")
	    public ResponseEntity<AirlineEntity> getAirlineById(
	            @PathVariable Long id) {

	        return ResponseEntity.ok(
	                airlineService.getAirlineById(id));
	    }

	    // Update airline
	    @PutMapping("/{id}")
	    @PreAuthorize("hasRole('ADMIN')")
	    public ResponseEntity<AirlineEntity> updateAirline(
	            @PathVariable Long id,
	            @RequestBody AirlineEntity airline) {

	        return ResponseEntity.ok(
	                airlineService.updateAirline(id, airline));
	    }

	    // Activate or deactivate airline
	    @PatchMapping("/{id}/status")
	    @PreAuthorize("hasRole('ADMIN')")
	    public ResponseEntity<AirlineEntity> updateAirlineStatus(
	            @PathVariable Long id,
	            @RequestParam boolean active) {

	        return ResponseEntity.ok(
	                airlineService.updateAirlineStatus(id, active));
	    }

	    // Delete airline
	    @DeleteMapping("/{id}")
	    @PreAuthorize("hasRole('ADMIN')")
	    public ResponseEntity<Void> deleteAirline(
	            @PathVariable Long id) {

	        airlineService.deleteAirline(id);
	        return ResponseEntity.noContent().build();
	    }
}
