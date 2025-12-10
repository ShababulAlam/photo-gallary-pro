import { create } from 'zustand';
import { Photo } from '../types/photo';
import { getFromLocalStorage, saveToLocalStorage } from '../lib/utils';

interface GalleryState {
  // Search state
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Pagination state
  page: number;
  setPage: (p: number) => void;
  incrementPage: () => void;
  resetPage: () => void;

  // Page cache (in-memory cache for loaded pages)
  pagesCache: Record<number, Photo[]>;
  setPageCache: (page: number, photos: Photo[]) => void;
  clearCache: () => void;

  // Favorites (optimistic UI + localStorage persistence)
  favorites: Record<number, boolean>;
  toggleFavorite: (id: number) => void;
  loadFavorites: () => void;

  // Loading & Error states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;

  // Modal state (for future enhancement)
  selectedPhotoId: number | null;
  setSelectedPhotoId: (id: number | null) => void;
}

const FAVORITES_KEY = 'photo_gallery_favorites';

export const useGalleryStore = create<GalleryState>((set, get) => ({
  // Search
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  // Pagination
  page: 1,
  setPage: (p) => set({ page: p }),
  incrementPage: () => set((state) => ({ page: state.page + 1 })),
  resetPage: () => set({ page: 1 }),

  // Cache
  pagesCache: {},
  setPageCache: (page, photos) =>
    set((state) => ({
      pagesCache: { ...state.pagesCache, [page]: photos },
    })),
  clearCache: () => set({ pagesCache: {}, page: 1 }),

  // Favorites
  favorites: {},
  toggleFavorite: (id) => {
    set((state) => {
      const newFavorites = {
        ...state.favorites,
        [id]: !state.favorites[id],
      };
      // Persist to localStorage
      saveToLocalStorage(FAVORITES_KEY, newFavorites);
      return { favorites: newFavorites };
    });
  },
  loadFavorites: () => {
    const favorites = getFromLocalStorage<Record<number, boolean>>(
      FAVORITES_KEY,
      {}
    );
    set({ favorites });
  },

  // Loading & Error
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  error: null,
  setError: (error) => set({ error }),

  // Modal
  selectedPhotoId: null,
  setSelectedPhotoId: (id) => set({ selectedPhotoId: id }),
}));
