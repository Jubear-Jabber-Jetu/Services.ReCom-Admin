import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  PaginatedReComLeads,
  ReComLead,
  ReComSummaryStats,
  SortKey,
} from '../models/recom-lead.models';

@Injectable({ providedIn: 'root' })
export class ReComAdminApiService {
  private readonly apiUrl = `${environment.apiBaseUrl}/admin/recom/api`;

  constructor(private http: HttpClient) {}

  getLeadsPaged(params: {
    page: number;
    pageSize: number;
    search?: string;
    service?: string;
    dateFrom?: string;
    dateTo?: string;
    sortBy?: SortKey;
    sortDir?: 'asc' | 'desc';
  }): Observable<PaginatedReComLeads> {
    let httpParams = new HttpParams()
      .set('page', params.page)
      .set('pageSize', params.pageSize);

    if (params.search?.trim()) httpParams = httpParams.set('search', params.search.trim());
    if (params.service && params.service !== 'All') httpParams = httpParams.set('service', params.service);
    if (params.dateFrom) httpParams = httpParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) httpParams = httpParams.set('dateTo', params.dateTo);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);

    return this.http.get<PaginatedReComLeads>(`${this.apiUrl}/leads/paged`, { params: httpParams });
  }

  getSummaryStats(): Observable<ReComSummaryStats> {
    return this.http.get<ReComSummaryStats>(`${this.apiUrl}/stats/summary`);
  }

  getLeadDetails(id: number): Observable<ReComLead> {
    return this.http.get<ReComLead>(`${this.apiUrl}/leads/${id}`);
  }

  deleteLead(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/leads/${id}`);
  }
}
