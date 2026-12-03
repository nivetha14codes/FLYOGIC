package com.flightbooking.airlinemanagement.service;
import java.util.List;

import org.springframework.stereotype.Service;

import com.flightbooking.airlinemanagement.entity.AirlineEntity;
import com.flightbooking.airlinemanagement.repository.AirlineRepository;
@Service
public class AirlineService {
	private final AirlineRepository airlineRepository;

    public AirlineService(AirlineRepository airlineRepository) {
        this.airlineRepository = airlineRepository;
    }

    // Add new airline
    public AirlineEntity addAirline(AirlineEntity airline) {

        if (airline.getAirlineName() == null
                || airline.getAirlineName().isBlank()) {
            throw new RuntimeException("Airline name is required");
        }

        if (airline.getAirlineCode() == null
                || airline.getAirlineCode().isBlank()) {
            throw new RuntimeException("Airline code is required");
        }

        airline.setAirlineName(airline.getAirlineName().trim());
        airline.setAirlineCode(
                airline.getAirlineCode().trim().toUpperCase());

        if (airlineRepository.existsByAirlineNameIgnoreCase(
                airline.getAirlineName())) {
            throw new RuntimeException("Airline name already exists");
        }

        if (airlineRepository.existsByAirlineCodeIgnoreCase(
                airline.getAirlineCode())) {
            throw new RuntimeException("Airline code already exists");
        }

        airline.setActive(true);

        return airlineRepository.save(airline);
    }

    // Get all airlines
    public List<AirlineEntity> getAllAirlines() {
        return airlineRepository.findAll();
    }

    // Get airline by ID
    public AirlineEntity getAirlineById(Long id) {
        return airlineRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Airline not found"));
    }

    // Update airline
    public AirlineEntity updateAirline(
            Long id, AirlineEntity updatedAirline) {

        AirlineEntity existing = getAirlineById(id);

        if (updatedAirline.getAirlineName() == null
                || updatedAirline.getAirlineName().isBlank()) {
            throw new RuntimeException("Airline name is required");
        }

        if (updatedAirline.getAirlineCode() == null
                || updatedAirline.getAirlineCode().isBlank()) {
            throw new RuntimeException("Airline code is required");
        }

        String name = updatedAirline.getAirlineName().trim();
        String code = updatedAirline.getAirlineCode()
                .trim().toUpperCase();

        boolean duplicateName =
                airlineRepository.existsByAirlineNameIgnoreCase(name);

        if (duplicateName
                && !existing.getAirlineName().equalsIgnoreCase(name)) {
            throw new RuntimeException("Airline name already exists");
        }

        boolean duplicateCode =
                airlineRepository.existsByAirlineCodeIgnoreCase(code);

        if (duplicateCode
                && !existing.getAirlineCode().equalsIgnoreCase(code)) {
            throw new RuntimeException("Airline code already exists");
        }

        existing.setAirlineName(name);
        existing.setAirlineCode(code);
        existing.setCountry(updatedAirline.getCountry());
        existing.setContactEmail(updatedAirline.getContactEmail());

        return airlineRepository.save(existing);
    }

    // Activate or deactivate airline
    public AirlineEntity updateAirlineStatus(
            Long id, boolean active) {

        AirlineEntity airline = getAirlineById(id);
        airline.setActive(active);

        return airlineRepository.save(airline);
    }

    // Delete airline
    public void deleteAirline(Long id) {
        AirlineEntity airline = getAirlineById(id);
        airlineRepository.delete(airline);
    }
}
