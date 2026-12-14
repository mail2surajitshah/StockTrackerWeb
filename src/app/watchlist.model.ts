// Mirrors the my_watchlist table (JSON is camelCase).
export interface WatchlistItem {
  id: number;
  symbol: string;
  name: string;
  price: number | null;
  quantity: number | null;
  changePercent: string | null;   // varchar in the database, e.g. "1.25%"
  createdAt: string;              // ISO date string
  updatedAt: string | null;
}

// What the page sends when adding a stock
export type NewWatchlistItem = Pick<
  WatchlistItem,
  'symbol' | 'name' | 'price' | 'quantity' | 'changePercent'
>;
