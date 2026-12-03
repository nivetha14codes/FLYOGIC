import { jsPDF } from 'jspdf';
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api } from './services/api';
import QRCode from 'qrcode';

import {Router, RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  // Error messages
  errorMessage = '';
  seatErrorMessage = '';
  apiError = '';
  guidelinesError = '';

  // Flight data
  flights: any[] = [];
  selectedFlight: any = null;

  // Manage Booking
  userBookings: any[] = [];
  bookingRefunds: { [bookingReference: string]: any[] } = {};
  bookingLoading = false;
  bookingError = '';
  bookingMessage = '';
  showMyBookings = false;
// Cancellation Request
showCancellationPopup = false;
cancellationReference = '';
selectedCancellationReason = '';

cancellationError = '';

cancellationReasons = [
  'Change in travel plans',
  'Flight timing is not suitable',
  'Booked the wrong flight or date',
  'Other reason'
];
  // Seat selection
  selectedSeats: string[] = [];

  // Passenger details
  passengerCount = 1;

  passengers: {
    name: string;
    age: number | null;
    gender: string;
    phone: string;
  }[] = [];

  // Page visibility
  showBookingDetails = false;
  showPaymentPage = false;
  paymentSuccess = false;
// Admin Dashboard
showAdminDashboard = false;

// Admin Airline Management
airlines: any[] = [];
airlineLoading = false;
airlineError = '';
airlineMessage = '';

showAirlineForm = false;
editingAirlineId: number | null = null;

airlineForm = {
  airlineName: '',
  airlineCode: '',
  country: '',
  contactEmail: ''
};
// Admin Refund Requests
refundRequests: any[] = [];
refundLoading = false;
refundError = '';
refundMessage = '';
  // Payment information
  selectedPaymentMethod = '';
  bookingId = '';

  // Travel Guidelines
  showTravelGuidelines = false;
  travelGuidelinesAccepted = false;

  // Login and Register
  showAuthForm = false;
  authMode: 'login' | 'register' = 'login';
// Admin Login
showAdminLoginForm = false;
adminEmail = '';
adminPassword = '';
adminLoginError = '';
adminLoginLoading = false;
  authEmail = '';
  authPassword = '';
  authFullName = '';

  authError = '';
  authMessage = '';
  isAuthLoading = false;

  // Logged-in user information
  get loggedInUserName(): string {
    return sessionStorage.getItem('fullName') || '';
  }

  get loggedInUserRole(): string {
    return sessionStorage.getItem('role') || '';
  }

  get isVerifyTicketPage(): boolean {
  return this.router.url.startsWith('/verify-ticket');
}

  constructor(
    private api: Api,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Open Login Form
  openLogin() {
    this.authMode = 'login';
    this.authError = '';
    this.authMessage = '';
    this.authPassword = '';
    this.showAuthForm = true;
  }

  // Open Admin Login Popup
  openAdminLogin(): void {
    this.adminEmail = '';
    this.adminPassword = '';
    this.adminLoginError = '';
    this.adminLoginLoading = false;

    this.showAdminLoginForm = true;
  }

  // Close Admin Login Popup
  closeAdminLogin(): void {
    this.showAdminLoginForm = false;
    this.adminEmail = '';
    this.adminPassword = '';
    this.adminLoginError = '';
    this.adminLoginLoading = false;
  }

  // Submit Admin Login
  submitAdminLogin(): void {
    this.adminLoginError = '';

    const email = this.adminEmail.trim();
    const password = this.adminPassword;

    if (!email || !password) {
      this.adminLoginError =
        'Please enter your admin email and password.';
      return;
    }

    this.adminLoginLoading = true;

    this.api.loginUser({
      email,
      password
    }).subscribe({
      next: (response: any) => {
        this.adminLoginLoading = false;

        const role = String(response?.role ?? '').toUpperCase();

        // Only ADMIN accounts are allowed
        if (role !== 'ADMIN') {
          this.adminLoginError =
            'Access denied. Admin account only.';
          this.cdr.detectChanges();
          return;
        }

        if (!response?.token) {
          this.adminLoginError =
            'Login failed. Authentication token is missing.';
          this.cdr.detectChanges();
          return;
        }

        // Store the authenticated admin session
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem(
          'userId',
          String(response.id ?? '')
        );
        sessionStorage.setItem(
          'fullName',
          response.fullName || ''
        );
        sessionStorage.setItem(
          'email',
          response.email || email
        );
        sessionStorage.setItem('role', role);

        // Close popup and show existing Admin Dashboard
        this.showAdminLoginForm = false;
        this.showAuthForm = false;
        this.showMyBookings = false;
        this.showAdminDashboard = true;
        
        this.router.navigate(['/admin']);
        this.adminEmail = '';
        this.adminPassword = '';
        this.adminLoginError = '';

        // Load existing admin data
        this.loadFlights();
        this.loadRefundRequests();
        this.loadAirlines();
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        this.adminLoginLoading = false;

        this.adminLoginError =
          error?.error?.message ||
          'Login failed. Please check your admin credentials.';

        this.cdr.detectChanges();
      }
    });
  }

  // Open Register Form
  openRegister() {
    this.authMode = 'register';
    this.authError = '';
    this.authMessage = '';
    this.authPassword = '';
    this.showAuthForm = true;
  }

  // Register and Login
  submitAuth() {
    this.authError = '';
    this.authMessage = '';

    const email = this.authEmail.trim();
    const password = this.authPassword;

    if (!email) {
      this.authError = 'Please enter your email.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.authError = 'Please enter a valid email address.';
      return;
    }

    if (!password) {
      this.authError = 'Please enter your password.';
      return;
    }

    if (password.length < 6) {
      this.authError = 'Password must contain at least 6 characters.';
      return;
    }

    // Register user
    if (this.authMode === 'register') {
      const fullName = this.authFullName.trim();

      if (!fullName) {
        this.authError = 'Please enter your full name.';
        return;
      }

      this.isAuthLoading = true;

      this.api.registerUser({
        fullName,
        email,
        password
      }).subscribe({
        next: (response: any) => {
          this.isAuthLoading = false;

          this.authMessage =
            response?.message ||
            'Registration successful. Please sign in.';

          this.authMode = 'login';
          this.authEmail = '';
          this.authPassword = '';
          this.authFullName = '';

          this.cdr.detectChanges();
        },

        error: (error: any) => {
          this.isAuthLoading = false;

          this.authError =
            error?.error?.message ||
            error?.error?.error ||
            (error?.status === 409
              ? 'This email is already registered. Please sign in.'
              : error?.status === 0
                ? 'Cannot connect to the server. Please check whether the backend is running.'
                : 'Registration failed. Please try again.');

          this.cdr.detectChanges();
        }
      });

      return;
    }

    // Login user
    this.isAuthLoading = true;

    this.api.loginUser({
      email,
      password
    }).subscribe({
      next: (response: any) => {
        this.isAuthLoading = false;

        if (!response?.token) {
          this.authError =
            'Login response did not contain an authentication token.';
          this.cdr.detectChanges();
          return;
        }

        // Save login information
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('userId', String(response.id ?? ''));
        sessionStorage.setItem('fullName', response.fullName || '');
        sessionStorage.setItem('email', response.email || email);
        sessionStorage.setItem('role', response.role || 'USER');

        this.authMessage = 'Login successful!';
        this.authError = '';
        this.authPassword = '';
        this.showAuthForm = false;

        console.log('Login successful:', {
          id: response.id,
          fullName: response.fullName,
          email: response.email,
          role: response.role
        });

        this.cdr.detectChanges();
      },

      error: (error: any) => {
        this.isAuthLoading = false;

        this.authError =
          error?.error?.message ||
          error?.error?.error ||
          (error?.status === 0
            ? 'Cannot connect to the server. Please check whether the backend is running.'
            : 'Login failed. Please check your email and password.');

        this.cdr.detectChanges();
      }
    });
  }

  // Logout
  logout() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('fullName');
    sessionStorage.removeItem('email');
    sessionStorage.removeItem('role');

    // Reset Manage Booking
    this.showMyBookings = false;
    this.userBookings = [];
    this.bookingLoading = false;
    this.bookingError = '';
    this.bookingMessage = '';
    this.showAdminDashboard = false;
    
this.showAdminLoginForm = false;
    // Reset authentication form
    this.authMessage = '';
    this.authError = '';
    this.authPassword = '';
    this.authEmail = '';
    this.authFullName = '';
    this.showAuthForm = false;
    this.isAuthLoading = false;

    console.log('User logged out.');

    this.cdr.detectChanges();
  }

  // Check login status
  isLoggedIn(): boolean {
    return !!sessionStorage.getItem('token');
  }

  // Load bookings for the logged-in user
 // Load bookings for the logged-in user
loadUserBookings() {
  if (!this.isLoggedIn()) {
    this.userBookings = [];
    this.bookingRefunds = {};
    this.bookingLoading = false;
    this.bookingError = 'Please sign in to view your bookings.';
    this.bookingMessage = '';
    this.cdr.detectChanges();
    return;
  }

  const userId = Number(sessionStorage.getItem('userId'));

  if (!Number.isInteger(userId) || userId <= 0) {
    this.userBookings = [];
    this.bookingRefunds = {};
    this.bookingLoading = false;
    this.bookingError =
      'User information is missing. Please sign in again.';
    this.bookingMessage = '';
    this.cdr.detectChanges();
    return;
  }

  this.bookingLoading = true;
  this.bookingError = '';
  this.bookingMessage = '';

  this.api.getUserBookings(userId).subscribe({
    next: (data: any[]) => {
      this.userBookings = Array.isArray(data) ? data : [];
      this.bookingLoading = false;

      // Load refund details for each booking
      this.loadRefundsForBookings();

      this.cdr.detectChanges();

      console.log('Bookings received:', this.userBookings);
    },

    error: (error: any) => {
      console.error('Bookings error:', error);

      this.bookingLoading = false;
      this.bookingError =
        error?.error?.message || 'Unable to load your bookings.';

      this.cdr.detectChanges();
    }
  });
}
// Load refund details for each user booking
loadRefundsForBookings() {
  this.bookingRefunds = {};

  for (const booking of this.userBookings) {
    const reference = booking.bookingReference;

    if (!reference) {
      continue;
    }

    this.api.getRefundsByBooking(reference).subscribe({
      next: (refunds: any[]) => {
        this.bookingRefunds[reference] =
          Array.isArray(refunds) ? refunds : [];

        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error(
          `Unable to load refunds for ${reference}:`,
          error
        );
      }
    });
  }
}
// Load all refund requests for Admin
loadRefundRequests() {
  if (this.loggedInUserRole.toUpperCase() !== 'ADMIN') {
    this.refundError = 'Admin access required.';
    return;
  }

  this.refundLoading = true;
  this.refundError = '';
  this.refundMessage = '';

  this.api.getAllRefundRequests().subscribe({
    next: (data: any[]) => {
      this.refundRequests = Array.isArray(data) ? data : [];
console.log('Refund count:', data.length);
console.log('Refund JSON:', JSON.stringify(data[0], null, 2));
      this.refundLoading = false;
      this.cdr.detectChanges();
    },

    error: (error: any) => {
      console.error('Load refund requests error:', error);

      this.refundLoading = false;
      this.refundError =
        error?.error?.message ||
        'Unable to load refund requests.';

      this.cdr.detectChanges();
    }
  });
}
// Approve refund request
approveRefund(refundReference: string) {
  if (!confirm('Are you sure you want to approve this refund?')) {
    return;
  }

  this.refundError = '';
  this.refundMessage = '';

  this.api.approveRefund(refundReference).subscribe({
    next: () => {
      this.refundMessage = 'Refund approved successfully.';
      this.loadRefundRequests();
    },
    error: (error: any) => {
      this.refundError =
        error?.error?.message || 'Unable to approve refund.';
      this.cdr.detectChanges();
    }
  });
}

// Reject refund request
rejectRefund(refundReference: string) {
  if (!confirm('Are you sure you want to reject this refund?')) {
    return;
  }

  this.refundError = '';
  this.refundMessage = '';

  this.api.rejectRefund(refundReference).subscribe({
    next: () => {
      this.refundMessage = 'Refund rejected successfully.';
      this.loadRefundRequests();
    },
    error: (error: any) => {
      this.refundError =
        error?.error?.message || 'Unable to reject refund.';
      this.cdr.detectChanges();
    }
  });
}
  // Cancel a booking
  
  // Open the cancellation reason popup
  openCancellationPopup(reference: string) {
    this.cancellationReference = reference;
    this.selectedCancellationReason = '';
    this.cancellationError = '';
    this.bookingError = '';
    this.bookingMessage = '';
    this.showCancellationPopup = true;
  }

  // Close the cancellation popup
  closeCancellationPopup() {
    this.showCancellationPopup = false;
    this.cancellationReference = '';
    this.selectedCancellationReason = '';
    this.cancellationError = '';
  }

  // Submit the cancellation request
  submitCancellationRequest() {
    if (!this.selectedCancellationReason) {
      this.cancellationError = 'Please select a cancellation reason.';
      return;
    }

    if (!this.cancellationReference) {
      this.cancellationError = 'Booking reference is missing.';
      return;
    }

    this.cancellationError = '';
    this.bookingError = '';
    this.bookingMessage = '';

    this.api.cancelBooking(
      this.cancellationReference,
      this.selectedCancellationReason
    ).subscribe({
      next: (response: any) => {
        this.showCancellationPopup = false;
        this.bookingMessage =
          response?.message ||
          'Cancellation request submitted successfully. Awaiting admin approval.';

        this.cancellationReference = '';
        this.selectedCancellationReason = '';

        this.loadUserBookings();
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        this.cancellationError =
          error?.error?.message ||
          'Unable to submit the cancellation request.';

        this.cdr.detectChanges();
      }
    });
  }


  // Load Flights
  loadFlights() {
  this.api.getFlights().subscribe({
    next: (data: any[]) => {
      this.flights = data;
      this.apiError = '';
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      this.apiError = 'Unable to load flights from backend.';
      console.error(error);
      this.cdr.detectChanges();
    }
  });
}
// Load all airlines
loadAirlines() {
  this.airlineLoading = true;
  this.airlineError = '';

  this.api.getAirlines().subscribe({
    next: (data: any[]) => {
      this.airlines = Array.isArray(data) ? data : [];
      this.airlineLoading = false;
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      this.airlineLoading = false;
      this.airlineError =
        error?.error?.message || 'Unable to load airlines.';
      this.cdr.detectChanges();
    }
  });
}

// Open form to add an airline
openAddAirlineForm() {
  this.editingAirlineId = null;
  this.airlineForm = {
    airlineName: '',
    airlineCode: '',
    country: '',
    contactEmail: ''
  };

  this.airlineError = '';
  this.airlineMessage = '';
  this.showAirlineForm = true;
}

// Open form to edit an airline
openEditAirlineForm(airline: any) {
  this.editingAirlineId = airline.id;

  this.airlineForm = {
    airlineName: airline.airlineName || '',
    airlineCode: airline.airlineCode || '',
    country: airline.country || '',
    contactEmail: airline.contactEmail || ''
  };

  this.airlineError = '';
  this.airlineMessage = '';
  this.showAirlineForm = true;
}

// Close airline form
closeAirlineForm() {
  this.showAirlineForm = false;
  this.editingAirlineId = null;
  this.airlineError = '';
}

// Save or update airline
saveAirline() {
  this.airlineError = '';
  this.airlineMessage = '';

  const isEditing = this.editingAirlineId !== null;

  const airline = {
    airlineName: this.airlineForm.airlineName.trim(),
    airlineCode: this.airlineForm.airlineCode.trim().toUpperCase(),
    country: this.airlineForm.country.trim(),
    contactEmail: this.airlineForm.contactEmail.trim()
  };

  if (!airline.airlineName || !airline.airlineCode) {
    this.airlineError =
      'Airline name and airline code are required.';
    return;
  }

  if (
    airline.contactEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(airline.contactEmail)
  ) {
    this.airlineError = 'Please enter a valid contact email.';
    return;
  }

  this.airlineLoading = true;

  const request = isEditing
    ? this.api.updateAirline(this.editingAirlineId!, airline)
    : this.api.addAirline(airline);

  request.subscribe({
    next: () => {
      this.airlineLoading = false;
      this.showAirlineForm = false;
      this.editingAirlineId = null;

      this.airlineMessage = isEditing
        ? 'Airline updated successfully.'
        : 'Airline added successfully.';

      this.loadAirlines();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      this.airlineLoading = false;
      this.airlineError =
        error?.error?.message || 'Unable to save airline.';
      this.cdr.detectChanges();
    }
  });
}

// Activate or deactivate an airline
toggleAirlineStatus(airline: any) {
  const newStatus = !airline.active;
  const action = newStatus ? 'activate' : 'deactivate';

  if (!confirm(
    `Are you sure you want to ${action} ${airline.airlineName}?`
  )) {
    return;
  }

  this.airlineError = '';
  this.airlineMessage = '';

  this.api.updateAirlineStatus(airline.id, newStatus).subscribe({
    next: () => {
      this.airlineMessage =
        `${airline.airlineName} ${
          newStatus ? 'activated' : 'deactivated'
        } successfully.`;

      this.loadAirlines();
    },
    error: (error: any) => {
      this.airlineError =
        error?.error?.message ||
        'Unable to update airline status.';
      this.cdr.detectChanges();
    }
  });
}

// Delete an airline
deleteAirline(airline: any) {
  if (!confirm(
    `Are you sure you want to delete ${airline.airlineName}?`
  )) {
    return;
  }

  this.airlineError = '';
  this.airlineMessage = '';

  this.api.deleteAirline(airline.id).subscribe({
    next: () => {
      this.airlineMessage = 'Airline deleted successfully.';
      this.loadAirlines();
    },
    error: (error: any) => {
      this.airlineError =
        error?.error?.message || 'Unable to delete airline.';
      this.cdr.detectChanges();
    }
  });
}
// Cancel flight - Admin only
cancelFlight(flightId: number) {
  if (!confirm('Cancel this flight and process full refunds for affected bookings?')) {
    return;
  }

  this.api.cancelFlight(flightId).subscribe({
    next: () => {
      alert('Flight cancelled successfully. Full refunds processed.');
      this.loadFlights();
      this.loadRefundRequests();
    },
    error: (error: any) => {
      alert(error?.error?.message || 'Unable to cancel flight.');
      this.cdr.detectChanges();
    }
  });
}
  // Open or Close Travel Guidelines Popup
  toggleTravelGuidelines() {
    this.showTravelGuidelines = !this.showTravelGuidelines;
  }

  // Search Flights
  searchFlights(
    fromCity: string,
    toCity: string,
    departureDate: string,
    passengers: string
  ) {
    this.errorMessage = '';
    this.apiError = '';
    this.seatErrorMessage = '';
    this.flights = [];

    this.selectedFlight = null;
    this.selectedSeats = [];
    this.showBookingDetails = false;
    this.showPaymentPage = false;
    this.paymentSuccess = false;
    this.selectedPaymentMethod = '';
    this.bookingId = '';

    this.showTravelGuidelines = false;
    this.travelGuidelinesAccepted = false;
    this.guidelinesError = '';

    const from = fromCity.trim();
    const to = toCity.trim();
    const count = Number(passengers);

    if (!from || !to) {
      this.errorMessage =
        'Please enter departure and destination cities.';
      return;
    }

    if (from.toLowerCase() === to.toLowerCase()) {
      this.errorMessage =
        'Departure and destination cities cannot be the same.';
      return;
    }

    if (!departureDate) {
      this.errorMessage = 'Please select a departure date.';
      return;
    }

    const selectedDate = new Date(departureDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate < today
    ) {
      this.errorMessage =
        'Please select a valid date that is today or in the future.';
      return;
    }

    if (!Number.isInteger(count) || count < 1) {
      this.errorMessage = 'Please enter a valid passenger count.';
      return;
    }

    this.passengerCount = count;

    this.passengers = Array.from(
      { length: count },
      () => ({
        name: '',
        age: null,
        gender: '',
        phone: ''
      })
    );

    this.api.searchFlights(from, to).subscribe({
      next: (data: any[]) => {
        console.log('API response:', data);
        console.log('First flight:', data[0]);
        console.log('Flight fields:', Object.keys(data[0] ?? {}));

        this.flights = data.filter((flight: any) => {
          const flightDate =
            flight.departureTime?.substring(0, 10);

          const status =
            String(flight.status ?? '').toUpperCase();

          const routeMatches =
            String(flight.source ?? '').trim().toLowerCase() ===
              from.toLowerCase() &&
            String(flight.destination ?? '').trim().toLowerCase() ===
              to.toLowerCase();

          const dateMatches = flightDate === departureDate;
          const statusMatches = status === 'SCHEDULED';

          const seatsAvailable =
            Number(flight.availableseats ?? 0) >= count;

          return (
            routeMatches &&
            dateMatches &&
            statusMatches &&
            seatsAvailable
          );
        });

        if (this.flights.length === 0) {
          this.errorMessage =
            'No scheduled flights found for the selected route, date, and passenger count.';
        }

        console.log('Matching flights:', this.flights);
        this.cdr.detectChanges();
      },

      error: (error: any) => {
        this.apiError =
          'Unable to search flights. Please try again.';

        console.error('Search flights error:', error);
        this.cdr.detectChanges();
      }
    });
  }

  // Select Flight
  selectFlight(flight: any) {
    this.selectedFlight = flight;
    this.selectedSeats = [];

    this.showBookingDetails = false;
    this.showPaymentPage = false;
    this.paymentSuccess = false;

    this.selectedPaymentMethod = '';
    this.bookingId = '';
    this.seatErrorMessage = '';

    this.showTravelGuidelines = false;
    this.travelGuidelinesAccepted = false;
    this.guidelinesError = '';

    console.log('Selected flight:', flight);
  }

  // Select or Deselect Seat
  selectSeat(seatNumber: string) {
    if (this.selectedSeats.includes(seatNumber)) {
      this.selectedSeats = this.selectedSeats.filter(
        seat => seat !== seatNumber
      );
      return;
    }

    if (this.selectedSeats.length >= this.passengerCount) {
      alert(`You can select only ${this.passengerCount} seat(s).`);
      return;
    }

    this.seatErrorMessage = '';

    this.selectedSeats = [
      ...this.selectedSeats,
      seatNumber
    ];

    console.log('Selected seats:', this.selectedSeats);
  }

  // Continue to Booking Details
  continueToBooking() {
    if (!this.selectedFlight) {
      alert('Please select a flight first.');
      return;
    }

    if (this.selectedSeats.length !== this.passengerCount) {
      alert(`Please select ${this.passengerCount} seat(s).`);
      return;
    }

    this.seatErrorMessage = '';
    this.showPaymentPage = false;
    this.paymentSuccess = false;
    this.selectedPaymentMethod = '';
    this.bookingId = '';

    console.log('Selected flight:', this.selectedFlight);
    console.log('Selected seats:', this.selectedSeats);

    console.log(
      'Total price:',
      Number(this.selectedFlight.price) * this.passengerCount
    );

    this.showBookingDetails = true;
  }

  // Validate Passenger Details and Proceed to Payment
  proceedToPayment() {
    if (!this.isLoggedIn()) {
      alert('Please login before proceeding to payment.');
      this.openLogin();
      return;
    }

    if (!this.selectedFlight) {
      alert('Please select a flight first.');
      return;
    }

    if (this.selectedSeats.length !== this.passengerCount) {
      alert('Please select the required seats first.');
      return;
    }

    if (this.passengers.length !== this.passengerCount) {
      alert('Passenger details are missing. Please search again.');
      return;
    }

    for (let i = 0; i < this.passengers.length; i++) {
      const passenger = this.passengers[i];

      if (!passenger.name.trim()) {
        alert(`Please enter the name of Passenger ${i + 1}.`);
        return;
      }

      if (
        passenger.age === null ||
        !Number.isInteger(Number(passenger.age)) ||
        Number(passenger.age) < 1 ||
        Number(passenger.age) > 120
      ) {
        alert(`Please enter a valid age for Passenger ${i + 1}.`);
        return;
      }

      if (!passenger.gender) {
        alert(`Please select the gender of Passenger ${i + 1}.`);
        return;
      }

      const phone = passenger.phone.trim();

      if (!/^\+?[0-9]{10,15}$/.test(phone)) {
        alert(
          `Please enter a valid phone number for Passenger ${i + 1} (10–15 digits).`
        );
        return;
      }
    }

    if (!this.travelGuidelinesAccepted) {
      this.guidelinesError =
        'Please read and accept the Travel Guidelines before proceeding.';
      return;
    }

    this.guidelinesError = '';
    this.showBookingDetails = false;
    this.showPaymentPage = true;
    this.paymentSuccess = false;
    this.selectedPaymentMethod = '';
  }

  // Select Payment Method
  selectPaymentMethod(method: string) {
    this.selectedPaymentMethod = method;
  }

  // Demo Payment and Booking Confirmation
  payNow() {
    if (!this.selectedPaymentMethod) {
      alert('Please select a payment method.');
      return;
    }

    if (!this.isLoggedIn()) {
      alert('Please login before making a payment.');
      this.showPaymentPage = false;
      this.openLogin();
      return;
    }

    if (!this.selectedFlight?.id) {
      alert('Please select a valid flight.');
      return;
    }

    const email = sessionStorage.getItem('email');

    if (!email) {
      alert('Login email not found. Please login again.');
      this.logout();
      this.openLogin();
      return;
    }

    if (
      this.passengers.length !== this.passengerCount ||
      this.selectedSeats.length !== this.passengerCount
    ) {
      alert('Passenger details or seats are missing.');
      return;
    }

    const bookings = this.passengers.map((passenger, index) => ({
      flightId: Number(this.selectedFlight.id),
      passengerName: passenger.name.trim(),
      passengerEmail: email,
      passengerPhone: passenger.phone.trim(),
      seatNumber: this.selectedSeats[index]
    }));

    const references: string[] = [];
    let failed = false;

    const handleError = (error: any) => {
      if (failed) {
        return;
      }

      failed = true;

      console.error('Booking/payment confirmation error:', error);

      alert(
        error?.error?.message ||
        'Booking could not be completed. Please check the booking status.'
      );

      this.cdr.detectChanges();
    };

    const confirmNext = (index: number) => {
      if (failed) {
        return;
      }

      if (index >= references.length) {
        this.bookingId = references.join(', ');
        this.paymentSuccess = true;
        this.showPaymentPage = false;
        this.cdr.detectChanges();
        return;
      }

      this.api.confirmBooking(references[index]).subscribe({
        next: () => confirmNext(index + 1),
        error: handleError
      });
    };

    const createNext = (index: number) => {
      if (failed) {
        return;
      }

      if (index >= bookings.length) {
        confirmNext(0);
        return;
      }

      this.api.createBooking(bookings[index]).subscribe({
        next: (response: any) => {
          const reference =
            response?.bookingReference ?? response?.reference;

          if (!reference) {
            handleError({
              error: {
                message: 'Booking reference missing from server response.'
              }
            });
            return;
          }

          references.push(reference);
          createNext(index + 1);
        },

        error: handleError
      });
    };

    createNext(0);
  }

  // Open My Bookings page
  openMyBookings() {
  if (!this.isLoggedIn()) {
    this.showMyBookings = true;
    this.showAdminDashboard = false;
    this.userBookings = [];
    this.bookingLoading = false;
    this.bookingError = 'Please sign in to view your bookings.';
    this.bookingMessage = '';
    return;
  }

  if (this.loggedInUserRole.toUpperCase() === 'ADMIN') {
    this.showAdminDashboard = true;
    this.showMyBookings = false;
    this.loadFlights();
    this.loadRefundRequests();
    return;
  }

  this.showAdminDashboard = false;
  this.showMyBookings = true;
  this.loadUserBookings();
}

  // Return to Flights / Home
  openFlights() {
    this.showMyBookings = false;
     this.showAdminDashboard = false;
     
    this.scrollToSection('flight-search');
  }

  // Scroll to a page section
  scrollToSection(sectionId: string) {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  // Return to Home and Reset Booking State
  backToHome(
    fromCity?: HTMLInputElement,
    toCity?: HTMLInputElement,
    departureDate?: HTMLInputElement,
    passengerInput?: HTMLInputElement
  ) {
    // Optional references keep compatibility with the current app.html
    if (fromCity) fromCity.value = '';
    if (toCity) toCity.value = '';
    if (departureDate) departureDate.value = '';
    if (passengerInput) passengerInput.value = '1';

    this.flights = [];
    this.selectedFlight = null;
    this.selectedSeats = [];
    this.passengers = [];
    this.passengerCount = 1;

    this.showMyBookings = false;
    this.userBookings = [];
    this.bookingLoading = false;
    this.bookingError = '';
    this.bookingMessage = '';

    this.showBookingDetails = false;
    this.showPaymentPage = false;
    this.paymentSuccess = false;

    this.selectedPaymentMethod = '';
    this.bookingId = '';

    this.showTravelGuidelines = false;
    this.travelGuidelinesAccepted = false;
    this.guidelinesError = '';

    this.errorMessage = '';
    this.apiError = '';
    this.seatErrorMessage = '';

    this.cdr.detectChanges();
  }
  

async downloadTicketPdf(reference: string) {
  this.api.getTicketDetails(reference).subscribe({
    next: async (ticket: any) => {
      try {
        const doc = new jsPDF('p', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();

        const safeText = (value: any): string =>
          value === null || value === undefined || value === ''
            ? 'N/A'
            : String(value);

        const formatDate = (value: any): string => {
          if (!value) return 'N/A';

          const date = new Date(value);

          return Number.isNaN(date.getTime())
            ? String(value)
            : date.toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });
        };

        const navy: [number, number, number] = [13, 55, 82];
        const blue: [number, number, number] = [35, 112, 153];
        const gold: [number, number, number] = [240, 190, 75];
        const light: [number, number, number] = [242, 246, 249];
        const grey: [number, number, number] = [100, 116, 130];
        const dark: [number, number, number] = [35, 45, 55];

        const left = 15;
        const right = pageWidth - 15;
        const cardWidth = pageWidth - 30;

        // White page background
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, pageWidth, 297, 'F');

        // Main ticket card
        doc.setFillColor(...light);
        doc.roundedRect(left, 20, cardWidth, 245, 5, 5, 'F');

        // Navy header
        doc.setFillColor(...navy);
        doc.roundedRect(left, 20, cardWidth, 43, 5, 5, 'F');
        doc.rect(left, 48, cardWidth, 15, 'F');

        // Flyogic branding
        doc.setTextColor(...gold);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(23);
        doc.text('FLYOGIC', left + 8, 36);

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('YOUR JOURNEY BEGINS HERE', left + 8, 44);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('BOARDING PASS', right - 8, 35, {
          align: 'right'
        });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('E-TICKET CONFIRMATION', right - 8, 43, {
          align: 'right'
        });

        // Booking reference
        doc.setTextColor(...grey);
        doc.setFontSize(8);
        doc.text('BOOKING REFERENCE', left + 8, 75);

        doc.setTextColor(...navy);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text(safeText(ticket.bookingReference), left + 8, 83, {
          maxWidth: 90
        });

        // Booking status
        doc.setFillColor(...gold);
        doc.roundedRect(right - 48, 70, 40, 12, 3, 3, 'F');

        doc.setTextColor(...navy);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(
          safeText(ticket.bookingStatus).toUpperCase(),
          right - 28,
          77.5,
          { align: 'center', maxWidth: 36 }
        );

        // Passenger details
        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('PASSENGER NAME', left + 8, 98);

        doc.setTextColor(...dark);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(safeText(ticket.passengerName), left + 8, 106, {
          maxWidth: cardWidth - 16
        });

        // Flight route panel
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(left + 5, 116, cardWidth - 10, 54, 3, 3, 'F');

        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('FROM', left + 12, 128);
        doc.text('TO', right - 12, 128, { align: 'right' });

        doc.setTextColor(...navy);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text(safeText(ticket.source), left + 12, 140, {
          maxWidth: 50
        });
        doc.text(safeText(ticket.destination), right - 12, 140, {
          align: 'right',
          maxWidth: 50
        });

        // Route line and plane symbol
        const centerX = pageWidth / 2;

        doc.setDrawColor(...gold);
        doc.setLineWidth(1);
        doc.line(left + 52, 136, centerX - 8, 136);
        doc.line(centerX + 8, 136, right - 52, 136);

        doc.setTextColor(...blue);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('>', centerX, 139, { align: 'center' });

        // Airline and flight number
        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('AIRLINE', left + 8, 184);
        doc.text('FLIGHT NUMBER', left + 75, 184);
        doc.text('SEAT', right - 35, 184);

        doc.setTextColor(...dark);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text(safeText(ticket.airlineName), left + 8, 192, {
          maxWidth: 60
        });
        doc.text(safeText(ticket.flightNumber), left + 75, 192, {
          maxWidth: 45
        });
        doc.text(safeText(ticket.seatNumber), right - 35, 192, {
          maxWidth: 25
        });

        // Dotted divider
        doc.setDrawColor(190, 202, 212);
        doc.setLineWidth(0.4);
        doc.setLineDashPattern([2, 2], 0);
        doc.line(left + 5, 202, right - 5, 202);
        doc.setLineDashPattern([], 0);

        // Journey times
        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('DEPARTURE', left + 8, 214);
        doc.text('ARRIVAL', left + 85, 214);

        doc.setTextColor(...dark);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text(formatDate(ticket.departureTime), left + 8, 222, {
          maxWidth: 70
        });
        doc.text(formatDate(ticket.arrivalTime), left + 85, 222, {
          maxWidth: 75
        });

        // Passenger email and total amount
        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('PASSENGER EMAIL', left + 8, 235);
        doc.text('TOTAL AMOUNT', right - 55, 235);

        doc.setTextColor(...dark);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(safeText(ticket.passengerEmail), left + 8, 242, {
          maxWidth: 85
        });
        doc.text('Rs. ' + safeText(ticket.totalAmount), right - 55, 242, {
          maxWidth: 45
        });

 // Generate verification URL for QR code
const qrData =
  `http://localhost:4200/verify-ticket?reference=${encodeURIComponent(
    ticket.bookingReference
  )}`;

const qrCodeImage = await QRCode.toDataURL(qrData, {
  width: 300,
  margin: 1
});

        // Add QR code in a dedicated white box
        const qrSize = 25;
        const qrX = right - qrSize - 8;
        const qrY = 170;

        doc.setFillColor(255, 255, 255);
        doc.roundedRect(qrX - 3, qrY - 5, qrSize + 6, qrSize + 10, 2, 2, 'F');
        doc.addImage(qrCodeImage, 'PNG', qrX, qrY, qrSize, qrSize);

        doc.setTextColor(...grey);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6);
        doc.text('BOOKING QR', qrX + qrSize / 2, qrY + qrSize + 3, {
          align: 'center'
        });

        // Footer
        doc.setFillColor(...navy);
        doc.roundedRect(left, 251, cardWidth, 14, 3, 3, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text(
          'Thank you for choosing Flyogic!',
          pageWidth / 2,
          259.5,
          { align: 'center' }
        );

        // Save only after QR code is added
        doc.save(
          `Flyogic-Ticket-${safeText(ticket.bookingReference)}.pdf`
        );
      } catch (error) {
        console.error('PDF generation failed:', error);
        alert('Unable to generate ticket PDF. Please try again.');
      }
    },

    error: (error: any) => {
      console.error('Ticket download failed:', error);
      alert(
        error?.error?.message ||
        'Unable to download ticket. Please try again.'
      );
    }
  });
}




}