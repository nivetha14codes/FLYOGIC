
import { Component,ChangeDetectorRef, OnInit  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from '../services/api';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit  {
  activeSection = 'dashboard';
  totalFlights = 0;
totalBookings = 0;
totalRefundRequests = 0;
totalAirlines = 0;
loadDashboardSummary(): void {
  this.api.getFlights().subscribe({
    next: (data: any[]) => {
      this.totalFlights = Array.isArray(data) ? data.length : 0;
      this.cdr.detectChanges();
    },
    error: (error: any) => console.error(error)
  });

  this.api.getAllBookings().subscribe({
    next: (data: any[]) => {
      this.totalBookings = Array.isArray(data) ? data.length : 0;
      this.cdr.detectChanges();
    },
    error: (error: any) => console.error(error)
  });

  this.api.getAllRefundRequests().subscribe({
    next: (data: any[]) => {
      this.totalRefundRequests = Array.isArray(data) ? data.length : 0;
      this.cdr.detectChanges();
    },
    error: (error: any) => console.error(error)
  });

  this.api.getAirlines().subscribe({
    next: (data: any[]) => {
      this.totalAirlines = Array.isArray(data) ? data.length : 0;
      this.cdr.detectChanges();
    },
    error: (error: any) => console.error(error)
  });
}
flights: any[] = [];
bookings: any[] = [];
bookingLoading = false;
bookingError = '';
refunds: any[] = [];
refundLoading = false;
refundError = '';
refundSuccess = '';
processingRefundReference: string | null = null;
flightLoading = false;
flightError = '';
airlines: any[] = [];
airlineLoading = false;
airlineError = '';
airlineSuccess = '';

showAirlineForm = false;
airlineSaving = false;
editingAirlineId: number | null = null;

newAirline = {
  airlineName: '',
  airlineCode: '',
  country: '',
  contactEmail: ''
};
  showAddFlightForm = false;
  flightSaving = false;
  flightSuccess = '';

  newFlight = {
    flightNumber: '',
    airlineName: '',
    source: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    price: 0,
    availableseats: 0
  };

  constructor(private router: Router,
    private api: Api,private cdr: ChangeDetectorRef
  ) {}
ngOnInit(): void {
  this.loadDashboardSummary();
}
  get sectionTitle(): string {
    const titles: Record<string, string> = {
      flights: 'Manage Flights',
      bookings: 'Bookings',
      refunds: 'Refund Requests'
    };
    return titles[this.activeSection] || 'Dashboard';
  }

  get sectionDescription(): string {
    const descriptions: Record<string, string> = {
      flights: 'Flight management will be connected here.',
      bookings: 'Passenger booking details will be displayed here.',
      refunds: 'Refund requests will be displayed here.'
    };
    return descriptions[this.activeSection] || '';
  }
selectSection(section: string, event?: Event): void {
  event?.preventDefault();
  this.activeSection = section;

  if (section === 'flights') {
    this.loadFlights();
  }

  if (section === 'bookings') {
    this.loadBookings();
  }
  if (section === 'refunds') {
  this.loadRefunds();
}
if (section === 'airlines') {
  this.loadAirlines();
}
}

  logout(): void {
    sessionStorage.clear();
    this.router.navigate(['/']);
  }
 
loadFlights(): void {
  this.flightLoading = true;
  this.flightError = '';

  this.api.getFlights().subscribe({
    next: (data: any[]) => {
      console.log('Flights response:', data);
      this.flights = Array.isArray(data) ? data : [];
      this.flightLoading = false;
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Load flights error:', error);
      this.flightError =
        'Unable to load flights. Status: ' + error.status;
      this.flightLoading = false;
      this.cdr.detectChanges();
    }
  });
}
loadAirlines(): void {
  this.airlineLoading = true;
  this.airlineError = '';

  this.api.getAirlines().subscribe({
    next: (data: any[]) => {
      this.airlines = Array.isArray(data) ? data : [];
      this.airlineLoading = false;
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Load airlines error:', error);

      this.airlineError =
        error.status === 403
          ? 'You are not authorized to view airlines.'
          : 'Unable to load airlines. Status: ' + error.status;

      this.airlineLoading = false;
      this.cdr.detectChanges();
    }
  });
}
openAddAirlineForm(): void {
  this.editingAirlineId = null;

  this.newAirline = {
    airlineName: '',
    airlineCode: '',
    country: '',
    contactEmail: ''
  };

  this.airlineError = '';
  this.airlineSuccess = '';
  this.showAirlineForm = true;
}

openEditAirlineForm(airline: any): void {
  this.editingAirlineId = airline.id;

  this.newAirline = {
    airlineName: airline.airlineName,
    airlineCode: airline.airlineCode,
    country: airline.country,
    contactEmail: airline.contactEmail
  };

  this.airlineError = '';
  this.airlineSuccess = '';
  this.showAirlineForm = true;
}

closeAirlineForm(): void {
  this.showAirlineForm = false;
  this.editingAirlineId = null;
}
saveAirline(): void {
  this.airlineSaving = true;
  this.airlineError = '';
  this.airlineSuccess = '';

  const airline = { ...this.newAirline };

  const request = this.editingAirlineId !== null
    ? this.api.updateAirline(this.editingAirlineId, airline)
    : this.api.addAirline(airline);

  request.subscribe({
    next: () => {
      const wasEditing = this.editingAirlineId !== null;

      this.airlineSaving = false;
      this.airlineSuccess = this.editingAirlineId !== null
        ? 'Airline updated successfully!'
        : 'Airline added successfully!';

      this.showAirlineForm = false;
      this.editingAirlineId = null;

      this.loadAirlines();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Save airline error:', error);

      this.airlineSaving = false;
      this.airlineError = error.status === 403
        ? 'You are not authorized to save airlines.'
        : 'Unable to save airline. Status: ' + error.status;

      this.cdr.detectChanges();
    }
  });
}
toggleAirlineStatus(airline: any): void {
  const newStatus = !airline.active;

  this.airlineError = '';
  this.airlineSuccess = '';

  this.api.updateAirlineStatus(airline.id, newStatus).subscribe({
    next: () => {
      this.airlineSuccess = newStatus
        ? 'Airline activated successfully!'
        : 'Airline deactivated successfully!';

      this.loadAirlines();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Update airline status error:', error);

      this.airlineError =
        'Unable to update airline status. Status: ' + error.status;

      this.cdr.detectChanges();
    }
  });
}
deleteAirline(airline: any): void {
  const confirmed = confirm(
    `Are you sure you want to delete airline ${airline.airlineName}?`
  );

  if (!confirmed) {
    return;
  }

  this.airlineError = '';
  this.airlineSuccess = '';

  this.api.deleteAirline(airline.id).subscribe({
    next: () => {
      this.airlineSuccess = 'Airline deleted successfully!';
      this.loadAirlines();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Delete airline error:', error);

      this.airlineError =
        'Unable to delete airline. Status: ' + error.status;

      this.cdr.detectChanges();
    }
  });
}
loadBookings(): void {
  this.bookingLoading = true;
  this.bookingError = '';

  this.api.getAllBookings().subscribe({
    next: (data: any[]) => {
      this.bookings = Array.isArray(data) ? data : [];
      this.bookingLoading = false;
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Load bookings error:', error);

      this.bookingError =
        error.status === 403
          ? 'You are not authorized to view all bookings.'
          : 'Unable to load bookings. Status: ' + error.status;

      this.bookingLoading = false;
      this.cdr.detectChanges();
    }
  });
}

loadRefunds(): void {
  this.refundLoading = true;
  this.refundError = '';
  this.refundSuccess = '';

  this.api.getAllRefundRequests().subscribe({
    next: (data: any[]) => {
      this.refunds = Array.isArray(data) ? data : [];
      this.refundLoading = false;
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Load refunds error:', error);
      this.refundError =
        error.status === 403
          ? 'You are not authorized to view refund requests.'
          : 'Unable to load refunds. Status: ' + error.status;
      this.refundLoading = false;
      this.cdr.detectChanges();
    }
  });
}

approveRefund(refund: any): void {
  if (refund.refundStatus !== 'PENDING') {
    return;
  }

  if (!confirm(`Approve refund ${refund.refundReference}?`)) {
    return;
  }

  this.processingRefundReference = refund.refundReference;
  this.refundError = '';
  this.refundSuccess = '';

  this.api.approveRefund(refund.refundReference).subscribe({
    next: () => {
      this.refundSuccess = 'Refund approved successfully!';
      this.processingRefundReference = null;
      this.loadRefunds();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Approve refund error:', error);
      this.refundError = 'Unable to approve refund. Status: ' + error.status;
      this.processingRefundReference = null;
      this.cdr.detectChanges();
    }
  });
}

rejectRefund(refund: any): void {
  if (refund.refundStatus !== 'PENDING') {
    return;
  }

  if (!confirm(`Reject refund ${refund.refundReference}?`)) {
    return;
  }

  this.processingRefundReference = refund.refundReference;
  this.refundError = '';
  this.refundSuccess = '';

  this.api.rejectRefund(refund.refundReference).subscribe({
    next: () => {
      this.refundSuccess = 'Refund rejected successfully!';
      this.processingRefundReference = null;
      this.loadRefunds();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      console.error('Reject refund error:', error);
      this.refundError = 'Unable to reject refund. Status: ' + error.status;
      this.processingRefundReference = null;
      this.cdr.detectChanges();
    }
  });
}

editingFlightId: number | null = null;
editFlightSuccess = '';

editFlight(flight: any): void {
  this.editingFlightId = flight.id;
  this.editFlightSuccess = '';

  this.newFlight = {
    flightNumber: flight.flightNumber,
    airlineName: flight.airlineName,
    source: flight.source,
    destination: flight.destination,
    departureTime: flight.departureTime?.slice(0, 16) ?? '',
    arrivalTime: flight.arrivalTime?.slice(0, 16) ?? '',
    price: Number(flight.price),
    availableseats: flight.availableseats
  };

  this.showAddFlightForm = true;
}
deleteFlight(flight: any): void {
  const confirmed = confirm(
    `Are you sure you want to delete flight ${flight.flightNumber}?`
  );

  if (!confirmed) {
    return;
  }

  this.flightError = '';
  this.flightSuccess = '';

  this.api.deleteFlight(flight.id).subscribe({
    next: () => {
      this.flightSuccess = 'Flight deleted successfully!';
      this.flightError = '';
      this.loadFlights();
      this.cdr.detectChanges();
    },
    error: (error: any) => {
      this.flightError =
        error.status === 403
          ? 'You are not authorized to delete this flight.'
          : 'Unable to delete flight. Please try again.';

      console.error('Delete flight error:', error);
      this.cdr.detectChanges();
    }
  });
}
  addFlight(): void {
    this.flightSaving = true;
    this.flightError = '';
    this.flightSuccess = '';

    const flight = {
      ...this.newFlight,
      departureTime: this.newFlight.departureTime,
      arrivalTime: this.newFlight.arrivalTime
    };

    const request = this.editingFlightId !== null
  ? this.api.updateFlight(this.editingFlightId, flight)
  : this.api.addFlight(flight);


request.subscribe({
  next: () => {
    const wasEditing = this.editingFlightId !== null;

    this.flightSaving = false;
    this.flightSuccess = wasEditing
      ? 'Flight updated successfully!'
      : 'Flight added successfully!';

    this.flightError = '';
    this.editingFlightId = null;
    this.showAddFlightForm = false;

    this.newFlight = {
      flightNumber: '',
      airlineName: '',
      source: '',
      destination: '',
      departureTime: '',
      arrivalTime: '',
      price: 0,
      availableseats: 0
    };
this.cdr.detectChanges();
    this.loadFlights();
    
  },
  error: (error: any) => {
    this.flightSaving = false;
    this.flightError =
      error.status === 403
        ? 'You are not authorized to save this flight.'
        : 'Unable to save flight. Please check the details.';
    console.error('Save flight error:', error);
    this.cdr.detectChanges();
  },
  complete: () => {
    this.flightSaving = false;
    this.cdr.detectChanges();}
});
  }}
