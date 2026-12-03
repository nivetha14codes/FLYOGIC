import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Api } from '../services/api';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-verify-ticket',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verify-ticket.html',
  styleUrl: './verify-ticket.css',
})
export class VerifyTicket implements OnInit {

  loading = true;
  valid = false;
  message = '';
  bookingReference = '';

  constructor(
    private route: ActivatedRoute,
    private api: Api,
     private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.bookingReference =
      this.route.snapshot.queryParamMap.get('reference') || '';

    if (!this.bookingReference) {
      this.loading = false;
      this.message = 'Booking reference is missing.';
      return;
    }

    this.api.verifyTicket(this.bookingReference).subscribe({
      next: (response: any) => {
        this.valid = response.valid;
        this.message = response.message;
        this.loading = false;
         this.cdr.detectChanges();
      },
      error: () => {
        this.valid = false;
        this.message = 'Unable to verify this ticket.';
        this.loading = false;
      }
    });
  }
}