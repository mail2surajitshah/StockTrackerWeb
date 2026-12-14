import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { StockService } from './stock.service';
import { WatchlistService } from './watchlist.service';
import { Stock } from './stock.model';
import { NewWatchlistItem, WatchlistItem } from './watchlist.model';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './watchlist.component.html',
  styleUrl: './watchlist.component.css'
})
export class WatchListComponent implements OnInit {
  private stockService = inject(StockService);
  private watchlistService = inject(WatchlistService);

  readonly maxResults = 10;

  // Stocks that can be searched (loaded once from GET /api/stocks)
  private catalog = signal<NewWatchlistItem[]>([]);
  catalogLoading = signal(false);

  watchlist = signal<WatchlistItem[]>([]);
  watchlistLoading = signal(false);

  query = signal('');
  adding = signal<string | null>(null);   // symbol currently being added
  error = signal<string | null>(null);
  message = signal<string | null>(null);

  private watchedSymbols = computed(
    () => new Set(this.watchlist().map(w => w.symbol.toUpperCase()))
  );

  results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return [];
    return this.catalog()
      .filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
      .slice(0, this.maxResults);
  });

  ngOnInit(): void {
    this.loadWatchlist();
    this.loadCatalog();
  }

  isWatched(symbol: string): boolean {
    return this.watchedSymbols().has(symbol.toUpperCase());
  }

  loadWatchlist(): void {
    this.watchlistLoading.set(true);
    this.watchlistService.getAll().subscribe({
      next: items => { this.watchlist.set(items); this.watchlistLoading.set(false); },
      error: () => { this.error.set('Could not load the watchlist. Is the API running?'); this.watchlistLoading.set(false); }
    });
  }

  private loadCatalog(): void {
    this.catalogLoading.set(true);
    this.stockService.getAll().subscribe({
      next: stocks => { this.catalog.set(stocks.map(s => this.toCandidate(s))); this.catalogLoading.set(false); },
      error: () => { this.error.set('Could not load stocks to search.'); this.catalogLoading.set(false); }
    });
  }

  // One place to adapt if your /api/stocks fields are named differently
  private toCandidate(s: Stock): NewWatchlistItem {
    return {
      symbol: s.symbol,
      name: s.name,
      price: s.price ?? null,
      quantity: null,        // a watchlist entry is not a holding
      changePercent: null
    };
  }

  add(candidate: NewWatchlistItem): void {
    if (this.isWatched(candidate.symbol) || this.adding()) return;

    this.adding.set(candidate.symbol);
    this.error.set(null);
    this.message.set(null);

    this.watchlistService.add(candidate).subscribe({
      next: created => {
        this.watchlist.update(list => [created, ...list]);
        this.message.set(`${candidate.symbol} added to your watchlist.`);
        this.adding.set(null);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(
          err.status === 409
            ? `${candidate.symbol} is already in your watchlist.`
            : err.status === 0
              ? 'Could not reach the API. Is it running?'
              : `Could not add ${candidate.symbol} (HTTP ${err.status}).`
        );
        this.adding.set(null);
      }
    });
  }

  remove(item: WatchlistItem): void {
    if (!confirm(`Remove ${item.symbol} from your watchlist?`)) return;
    this.error.set(null);
    this.message.set(null);
    this.watchlistService.remove(item.id).subscribe({
      next: () => this.watchlist.update(list => list.filter(w => w.id !== item.id)),
      error: () => this.error.set(`Could not remove ${item.symbol}.`)
    });
  }
}
