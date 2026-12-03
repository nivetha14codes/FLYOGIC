
package com.flightbooking.airlinemanagement.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.flightbooking.airlinemanagement.entity.BookingEntity;
import com.flightbooking.airlinemanagement.entity.FlightEntity;
import com.flightbooking.airlinemanagement.entity.PaymentEntity;
import com.flightbooking.airlinemanagement.entity.UserEntity;
import com.flightbooking.airlinemanagement.repository.BookingRepository;
import com.flightbooking.airlinemanagement.repository.FlightRepository;
import com.flightbooking.airlinemanagement.repository.PaymentRepository;
import com.flightbooking.airlinemanagement.repository.UserRepository;

import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;

@Service
public class TicketService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public TicketService(
            BookingRepository bookingRepository,
            FlightRepository flightRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository) {

        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }

    private UserEntity getCurrentUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            throw new RuntimeException("Please log in to access your ticket");
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Logged-in user not found"));
    }

    // Get ticket details - booking owner only
    public Map<String, Object> getTicketDetails(String bookingReference) {

        UserEntity currentUser = getCurrentUser();

        BookingEntity booking = bookingRepository
                .findByBookingReference(bookingReference)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (!booking.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException(
                    "You are not allowed to access this ticket");
        }

        if (!"CONFIRMED".equals(booking.getBookingStatus())) {
            throw new RuntimeException(
                    "Ticket is available only for confirmed bookings");
        }

        PaymentEntity payment = paymentRepository
                .findByBookingReference(bookingReference)
                .stream()
                .filter(p -> "SUCCESS".equals(p.getPaymentStatus()))
                .findFirst()
                .orElseThrow(() ->
                        new RuntimeException("Successful payment not found"));

        FlightEntity flight = flightRepository
                .findById(booking.getFlightId())
                .orElseThrow(() ->
                        new RuntimeException("Flight not found"));

        Map<String, Object> ticket = new HashMap<>();

        ticket.put("bookingReference", booking.getBookingReference());
        ticket.put("passengerName", booking.getPassengerName());
        ticket.put("passengerEmail", booking.getPassengerEmail());
        ticket.put("seatNumber", booking.getSeatNumber());
        ticket.put("bookingStatus", booking.getBookingStatus());
        ticket.put("amount", payment.getAmount());
        ticket.put("transactionReference", payment.getTransactionReference());
        ticket.put("flightNumber", flight.getFlightNumber());
        ticket.put("airlineName", flight.getAirlineName());
        ticket.put("source", flight.getSource());
        ticket.put("destination", flight.getDestination());
        ticket.put("departureTime", flight.getDepartureTime());
        ticket.put("arrivalTime", flight.getArrivalTime());

        return ticket;
    }

    // Generate ticket PDF - ownership is checked by getTicketDetails()
    public byte[] generateTicketPdf(String bookingReference)
            throws IOException {

        Map<String, Object> ticket =
                getTicketDetails(bookingReference);

        ByteArrayOutputStream outputStream =
                new ByteArrayOutputStream();

        Document document = new Document();

        try {
            PdfWriter.getInstance(document, outputStream);
            document.open();

            document.add(new Paragraph("FLYOGIC AIRLINES"));
            document.add(new Paragraph("FLIGHT E-TICKET"));
            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "Booking Reference: " + ticket.get("bookingReference")));
            document.add(new Paragraph(
                    "Passenger Name: " + ticket.get("passengerName")));
            document.add(new Paragraph(
                    "Passenger Email: " + ticket.get("passengerEmail")));
            document.add(new Paragraph(
                    "Flight Number: " + ticket.get("flightNumber")));
            document.add(new Paragraph(
                    "Airline: " + ticket.get("airlineName")));
            document.add(new Paragraph(
                    "From: " + ticket.get("source")));
            document.add(new Paragraph(
                    "To: " + ticket.get("destination")));
            document.add(new Paragraph(
                    "Departure: " + ticket.get("departureTime")));
            document.add(new Paragraph(
                    "Arrival: " + ticket.get("arrivalTime")));
            document.add(new Paragraph(
                    "Seat Number: " + ticket.get("seatNumber")));
            document.add(new Paragraph(
                    "Amount: " + ticket.get("amount")));
            document.add(new Paragraph(
                    "Transaction Reference: "
                            + ticket.get("transactionReference")));
            document.add(new Paragraph(
                    "Booking Status: " + ticket.get("bookingStatus")));

        } finally {
            if (document.isOpen()) {
                document.close();
            }
        }

        return outputStream.toByteArray();
    }
}
