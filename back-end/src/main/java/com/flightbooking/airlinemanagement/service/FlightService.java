
package com.flightbooking.airlinemanagement.service;


import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.flightbooking.airlinemanagement.entity.FlightEntity;
import com.flightbooking.airlinemanagement.repository.FlightRepository;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.repository.BookingRepository;
import com.flightbooking.airlinemanagement.service.RefundService;
@Service
public class FlightService {

    @Autowired
    private FlightRepository flightRepository;
    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RefundService refundService;

    // Get all flights
    public List<FlightEntity> getAllFlights() {
        return flightRepository.findAll();
    }

    // Get flight by ID
    public FlightEntity getFlightById(Long id) {
        return flightRepository.findById(id).orElse(null);
    }

    // Add flight
    public FlightEntity addFlight(FlightEntity flight) {
        return flightRepository.save(flight);
    }

    // Update flight
    public FlightEntity updateFlight(
            Long id, FlightEntity updatedFlight) {

        FlightEntity existingFlight =
                flightRepository.findById(id).orElse(null);

        if (existingFlight == null) {
            return null;
        }

        existingFlight.setFlightNumber(updatedFlight.getFlightNumber());
        existingFlight.setAirlineName(updatedFlight.getAirlineName());
        existingFlight.setSource(updatedFlight.getSource());
        existingFlight.setDestination(updatedFlight.getDestination());
        existingFlight.setDepartureTime(updatedFlight.getDepartureTime());
        existingFlight.setArrivalTime(updatedFlight.getArrivalTime());
        existingFlight.setPrice(updatedFlight.getPrice());
        existingFlight.setAvailableseats(updatedFlight.getAvailableseats());

        return flightRepository.save(existingFlight);
    }

    // Delete flight
    public void deleteFlight(Long id) {
        flightRepository.deleteById(id);
    }

    // Search flights
    public List<FlightEntity> searchFlights(
            String source, String destination) {

        return flightRepository
                .findBySourceIgnoreCaseAndDestinationIgnoreCase(
                        source, destination);
    }
    @Transactional
    public FlightEntity cancelFlight(Long id) {

        FlightEntity flight = flightRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Flight not found"));

        if ("CANCELLED".equalsIgnoreCase(flight.getStatus())) {
            throw new RuntimeException("Flight already cancelled");
        }

        flight.setStatus("CANCELLED");
        flightRepository.save(flight);

        List<BookingEntity> bookings =
                bookingRepository.findByFlightId(id);

        for (BookingEntity booking : bookings) {

            String status = booking.getBookingStatus();

            if ("CONFIRMED".equalsIgnoreCase(status)
                    || "PENDING".equalsIgnoreCase(status)
                    || "CANCELLATION_PENDING".equalsIgnoreCase(status)) {

                booking.setBookingStatus("CANCELLED");
                bookingRepository.save(booking);

                refundService.createRefundRequest(
                        booking.getBookingReference(),
                        "Flight cancelled by admin",
                        true
                );
            }
        }

        return flight;
    }

      

}

