'use client';

import { useState, useEffect, useCallback } from 'react';
import { useGalleryStore } from '../store/useGalleryStore';
import { debounce } from '../lib/utils';

/**
 * SearchBar with 300ms debounce to avoid excessive filtering.
 * Searches are performed client-side across loaded photos.
 */
export default function SearchBar() {
  const setSearchQuery = useGalleryStore((state) => state.setSearchQuery);
  const clearCache = useGalleryStore((state) => state.clearCache);
  const [inputValue, setInputValue] = useState('');

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setSearchQuery(value);
      // Reset cache when search query changes to force fresh results
      if (value.trim()) {
        clearCache();
      }
    }, 300),
    [setSearchQuery, clearCache]
  );

  useEffect(() => {
    debouncedSearch(inputValue);
  }, [inputValue, debouncedSearch]);

  const handleClear = () => {
    setInputValue('');
    setSearchQuery('');
    clearCache();
  };

  return (
    <div className="relative max-w-md w-full">
      <div className="relative">
        <input
          type="search"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search photos by title..."
          className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          aria-label="Search photos"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          🔍
        </div>
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>
      {inputValue && (
        <p className="mt-1 text-xs text-muted">
          Searching locally — results limited to loaded items
        </p>
      )}
    </div>
  );
}
