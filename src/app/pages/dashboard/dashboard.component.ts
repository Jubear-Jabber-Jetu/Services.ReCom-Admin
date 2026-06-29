import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReComAdminApiService } from '../../services/recom-admin-api.service';
import { AuthService } from '../../services/auth.service';
import {
  ReComLeadListItem,
  ReComSummaryStats,
  SERVICE_OPTIONS,
  SortKey,
} from '../../models/recom-lead.models';
import { DashboardUiModule } from '../../components/dashboard-ui.module';
import type { DateRange } from '../../models/date-range.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardUiModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  stats = signal<ReComSummaryStats | null>(null);
  listItems = signal<ReComLeadListItem[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  searchTerm = signal('');
  selectedService = signal('All');
  dateFrom = signal('');
  dateTo = signal('');
  sortKey = signal<SortKey>('submittedAt');
  sortDir = signal<'asc' | 'desc'>('desc');
  page = signal(1);
  pageSize = signal(25);
  totalCount = signal(0);
  totalPages = signal(0);
  selectedId = signal<number | null>(null);

  serviceOptions = computed(() => {
    const fromStats = this.stats()?.leadsByService.map(s => s.serviceName) ?? [];
    const merged = new Set([...SERVICE_OPTIONS.slice(1), ...fromStats]);
    return ['All', ...Array.from(merged)];
  });

  adminEmail: string | null = null;

  constructor(
    private api: ReComAdminApiService,
    private auth: AuthService,
  ) {
    this.adminEmail = this.auth.getEmail();
  }

  ngOnInit(): void {
    this.refreshAll();
  }

  refreshAll(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getSummaryStats().subscribe({
      next: stats => {
        this.stats.set(stats);
        this.loadPage();
      },
      error: err => {
        this.error.set(err.error?.message ?? err.message ?? 'Failed to load stats');
        this.loading.set(false);
      },
    });
  }

  loadPage(): void {
    this.api.getLeadsPaged({
      page: this.page(),
      pageSize: this.pageSize(),
      search: this.searchTerm(),
      service: this.selectedService(),
      dateFrom: this.dateFrom() || undefined,
      dateTo: this.dateTo() || undefined,
      sortBy: this.sortKey(),
      sortDir: this.sortDir(),
    }).subscribe({
      next: result => {
        this.listItems.set(result.items);
        this.totalCount.set(result.totalCount);
        this.totalPages.set(result.totalPages);
        this.page.set(result.page);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(err.error?.message ?? err.message ?? 'Failed to load leads');
        this.loading.set(false);
      },
    });
  }

  applyFilters(): void {
    this.page.set(1);
    this.loading.set(true);
    this.loadPage();
  }

  filterByService(service: string): void {
    this.selectedService.set(service);
    this.applyFilters();
  }

  onDateRangeApply(range: DateRange): void {
    this.dateFrom.set(range.from);
    this.dateTo.set(range.to);
    this.applyFilters();
  }

  clearDateFilter(): void {
    this.dateFrom.set('');
    this.dateTo.set('');
    this.applyFilters();
  }

  requestSort(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.applyFilters();
  }

  goToPage(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages()) return;
    this.page.set(nextPage);
    this.loading.set(true);
    this.loadPage();
  }

  changePageSize(size: number): void {
    this.pageSize.set(size);
    this.applyFilters();
  }

  delete(id: number): void {
    if (!confirm('Delete this lead?')) return;
    this.api.deleteLead(id).subscribe({
      next: () => this.refreshAll(),
      error: err => alert('Delete failed: ' + (err.error?.message ?? err.message)),
    });
  }

  logout(): void {
    this.auth.logout();
  }

  rowNumber(index: number): number {
    return (this.page() - 1) * this.pageSize() + index + 1;
  }
}
