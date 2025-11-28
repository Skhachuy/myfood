export interface SearchResult {
  stores: Array<{
    id: number;
    name: string;
    type: "store";
  }>;
  products: Array<{
    id: number;
    name: string;
    storeId: number;
    storeName: string;
    type: "product";
  }>;
}

export interface SearchHistory {
  id: string;
  query: string;
  timestamp: number;
}
