package com.flightbooking.airlinemanagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.flightbooking.airlinemanagement.entity.AirlineEntity;

@Repository
public interface AirlineRepository extends JpaRepository<AirlineEntity, Long>  {
	 boolean existsByAirlineNameIgnoreCase(String airlineName);

	    boolean existsByAirlineCodeIgnoreCase(String airlineCode);
}
