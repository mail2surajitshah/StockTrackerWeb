import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewWatchlistItem, WatchlistItem } from './watchlist.model';
// import { API_URL } from './stock.service';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private http = inject(HttpClient);
  // private baseUrl = `${API_URL}/api/watchlist`;
  private baseUrl = `${environment.apiUrl}/api/watchlist`;

  getAll(): Observable<WatchlistItem[]> {
    return this.http.get<WatchlistItem[]>(this.baseUrl);
  }

  add(item: NewWatchlistItem): Observable<WatchlistItem> {
    return this.http.post<WatchlistItem>(this.baseUrl, item);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
