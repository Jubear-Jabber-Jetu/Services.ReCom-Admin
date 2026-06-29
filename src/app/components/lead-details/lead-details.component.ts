import { Component, EventEmitter, Input, Output, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReComAdminApiService } from '../../services/recom-admin-api.service';
import { ReComLead } from '../../models/recom-lead.models';

@Component({
  selector: 'app-lead-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lead-details.component.html',
  styleUrl: './lead-details.component.scss',
})
export class LeadDetailsComponent implements OnInit {
  @Input({ required: true }) leadId!: number;
  @Output() close = new EventEmitter<void>();

  details = signal<ReComLead | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(private api: ReComAdminApiService) {}

  ngOnInit(): void {
    this.api.getLeadDetails(this.leadId).subscribe({
      next: d => { this.details.set(d); this.loading.set(false); },
      error: err => {
        this.error.set(err.error?.message ?? err.message ?? 'Failed to load lead');
        this.loading.set(false);
      },
    });
  }
}
