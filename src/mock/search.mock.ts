import { SearchHistory } from "@/types";

export let MOCK_SEARCH_HISTORY: SearchHistory[] = [];

export const addSearchHistory = (query: string): SearchHistory => {
  // Check if query already exists
  const existingIndex = MOCK_SEARCH_HISTORY.findIndex((h) => h.query === query);

  if (existingIndex > -1) {
    // Update timestamp and move to front
    MOCK_SEARCH_HISTORY.splice(existingIndex, 1);
  }

  const newHistory: SearchHistory = {
    id: Date.now().toString(),
    query,
    timestamp: Date.now(),
  };

  MOCK_SEARCH_HISTORY.unshift(newHistory);

  // Keep only last 20 searches
  if (MOCK_SEARCH_HISTORY.length > 20) {
    MOCK_SEARCH_HISTORY = MOCK_SEARCH_HISTORY.slice(0, 20);
  }

  return newHistory;
};

export const getSearchHistory = (): SearchHistory[] => {
  return MOCK_SEARCH_HISTORY;
};

export const clearSearchHistory = (): void => {
  MOCK_SEARCH_HISTORY = [];
};

export const removeSearchHistory = (id: string): void => {
  MOCK_SEARCH_HISTORY = MOCK_SEARCH_HISTORY.filter((h) => h.id !== id);
};
