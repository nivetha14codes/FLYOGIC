
import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams,
  HttpHeaders
} from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Api {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Add JWT token to authenticated requests
  private getAuthHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`
    });
  }

  // Get all flights
  getFlights() {
    return this.http.get<any[]>(
      `${this.baseUrl}/flights`
    );
  }

  // Add a new flight (Admin only)
  addFlight(flight: {
    flightNumber: string;
    airlineName: string;
    source: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    price: number;
    availableseats: number;
  }) {
    return this.http.post<any>(
      `${this.baseUrl}/flights`,
      flight,
      {
        headers: this.getAuthHeaders()
      }
    );
  }

updateFlight(flightId: number, flight: {
  flightNumber: string;
  airlineName: string;
  source: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableseats: number;
}) {
  return this.http.put<any>(
    `${this.baseUrl}/flights/${flightId}`,
    flight,
    { headers: this.getAuthHeaders() }
  );
}

  // Search flights by source and destination
  searchFlights(source: string, destination: string) {
    const params = new HttpParams()
      .set('source', source)
      .set('destination', destination);

    return this.http.get<any[]>(
      `${this.baseUrl}/flights/search`,
      { params }
    );
  }

  // Register a new user
  registerUser(user: {
    fullName: string;
    email: string;
    password: string;
  }) {
    return this.http.post<any>(
      `${this.baseUrl}/users/register`,
      user
    );
  }

  // Login an existing user
  loginUser(credentials: {
    email: string;
    password: string;
  }) {
    return this.http.post<any>(
      `${this.baseUrl}/users/login`,
      credentials
    );
  }

  // Create a new booking
  createBooking(booking: {
    flightId: number;
    passengerName: string;
    passengerEmail: string;
    passengerPhone: string;
    seatNumber: string;
  }) {
    return this.http.post<any>(
      `${this.baseUrl}/bookings`,
      booking,
      {
        headers: this.getAuthHeaders()
      }
    );
  }

  // Confirm booking after successful demo payment
  confirmBooking(reference: string) {
    return this.http.put<any>(
      `${this.baseUrl}/bookings/${encodeURIComponent(reference)}/confirm`,
      {},
      {
        headers: this.getAuthHeaders()
      }
    );
  }
// Delete a flight (Admin only)
deleteFlight(flightId: number) {
  return this.http.delete(
    `${this.baseUrl}/flights/${flightId}`,
    {
      headers: this.getAuthHeaders()
    }
  );
}


  // Submit a booking cancellation request with reason
  cancelBooking(reference: string, cancellationReason: string) {
    return this.http.put<any>(
      `${this.baseUrl}/bookings/${encodeURIComponent(reference)}/cancel`,
      {
        cancellationReason: cancellationReason
      },
      {
        headers: this.getAuthHeaders()
      }
    );
  }

  // Get bookings for the logged-in user
getUserBookings(userId: number) {
  return this.http.get<any[]>(
    `${this.baseUrl}/bookings/user/${userId}`,
    {
      headers: this.getAuthHeaders()
    }
  );
}
// Get all bookings (Admin only)
getAllBookings() {
  return this.http.get<any[]>(
    `${this.baseUrl}/bookings`,
    {
      headers: this.getAuthHeaders()
    }
  );
}
getAllRefundRequests() {
  return this.http.get<any[]>(
    `${this.baseUrl}/refunds`,
    { headers: this.getAuthHeaders() }
  );
}
// Get refund details for a booking
getRefundsByBooking(bookingReference: string) {
  return this.http.get<any[]>(
    `${this.baseUrl}/refunds/booking/${encodeURIComponent(bookingReference)}`,
    { headers: this.getAuthHeaders() }
  );
}
approveRefund(refundReference: string) {
  return this.http.post<any>(
    `${this.baseUrl}/refunds/${encodeURIComponent(refundReference)}/approve`,
    {},
    { headers: this.getAuthHeaders() }
  );
}

rejectRefund(refundReference: string) {
  return this.http.post<any>(
    `${this.baseUrl}/refunds/${encodeURIComponent(refundReference)}/reject`,
    {},
    { headers: this.getAuthHeaders() }
  );
}
cancelFlight(flightId: number) {
  return this.http.put(
    `${this.baseUrl}/flights/${flightId}/cancel`,
    {},
    { headers: this.getAuthHeaders() }
  );
}

getTicketDetails(reference: string) {
  return this.http.get<any>(
    `${this.baseUrl}/bookings/${encodeURIComponent(reference)}/ticket`,
    {
      headers: this.getAuthHeaders()
    }
  );
}
verifyTicket(reference: string) {
  return this.http.get<any>(
    `${this.baseUrl}/bookings/${encodeURIComponent(reference)}/verify`
  );
}

  // Get all airlines
  getAirlines() {
    return this.http.get<any[]>(
      `${this.baseUrl}/airlines`
    );
  }

  // Get airline by ID
  getAirlineById(id: number) {
    return this.http.get<any>(
      `${this.baseUrl}/airlines/${id}`
    );
  }

  // Add airline (Admin only)
  addAirline(airline: {
    airlineName: string;
    airlineCode: string;
    country: string;
    contactEmail: string;
  }) {
    return this.http.post<any>(
      `${this.baseUrl}/airlines`,
      airline,
      { headers: this.getAuthHeaders() }
    );
  }

  // Update airline (Admin only)
  updateAirline(id: number, airline: {
    airlineName: string;
    airlineCode: string;
    country: string;
    contactEmail: string;
  }) {
    return this.http.put<any>(
      `${this.baseUrl}/airlines/${id}`,
      airline,
      { headers: this.getAuthHeaders() }
    );
  }

  // Activate or deactivate airline (Admin only)
  updateAirlineStatus(id: number, active: boolean) {
    const params = new HttpParams().set('active', active);

    return this.http.patch<any>(
      `${this.baseUrl}/airlines/${id}/status`,
      {},
      {
        headers: this.getAuthHeaders(),
        params
      }
    );
  }

  // Delete airline (Admin only)
  deleteAirline(id: number) {
    return this.http.delete(
      `${this.baseUrl}/airlines/${id}`,
      { headers: this.getAuthHeaders() }
    );
  }

}
