package com.flightbooking.airlinemanagement.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
@Entity
@Table(name = "airline")
public class AirlineEntity {
	 @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;

	    @Column(nullable = false, unique = true)
	    private String airlineName;

	    @Column(nullable = false, unique = true, length = 10)
	    private String airlineCode;

	    private String country;

	    private String contactEmail;

	    @Column(nullable = false)
	    private boolean active = true;

	    public AirlineEntity() {
	    }

	    public AirlineEntity(String airlineName, String airlineCode,
	                         String country, String contactEmail) {
	        this.airlineName = airlineName;
	        this.airlineCode = airlineCode;
	        this.country = country;
	        this.contactEmail = contactEmail;
	        this.active = true;
	    }

	    public Long getId() {
	        return id;
	    }

	    public void setId(Long id) {
	        this.id = id;
	    }

	    public String getAirlineName() {
	        return airlineName;
	    }

	    public void setAirlineName(String airlineName) {
	        this.airlineName = airlineName;
	    }

	    public String getAirlineCode() {
	        return airlineCode;
	    }

	    public void setAirlineCode(String airlineCode) {
	        this.airlineCode = airlineCode;
	    }

	    public String getCountry() {
	        return country;
	    }

	    public void setCountry(String country) {
	        this.country = country;
	    }

	    public String getContactEmail() {
	        return contactEmail;
	    }

	    public void setContactEmail(String contactEmail) {
	        this.contactEmail = contactEmail;
	    }

	    public boolean isActive() {
	        return active;
	    }

	    public void setActive(boolean active) {
	        this.active = active;
	    }

	    @Override
	    public String toString() {
	        return "AirlineEntity{" +
	                "id=" + id +
	                ", airlineName='" + airlineName + '\'' +
	                ", airlineCode='" + airlineCode + '\'' +
	                ", country='" + country + '\'' +
	                ", contactEmail='" + contactEmail + '\'' +
	                ", active=" + active +
	                '}';
	    }
}
