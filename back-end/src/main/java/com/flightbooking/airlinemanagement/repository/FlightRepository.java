


package com.flightbooking.airlinemanagement.repository;

import java.util.List;


import org.springframework.data.jpa.repository.JpaRepository;

import com.flightbooking.airlinemanagement.entity.FlightEntity;



public interface FlightRepository
        extends JpaRepository<FlightEntity, Long> {

    List<FlightEntity> findBySourceIgnoreCaseAndDestinationIgnoreCase(
            String source, String destination);
}
