'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { fetchPhotosClient } from '../lib/api';
import { useGalleryStore } from '../store/useGalleryStore';
import PhotoCard from './PhotoCard';
import { Photo } from '../types/photo';
import { Spinner } from './Loader';
import { ErrorDisplay } from './ErrorBoundary';

interface PhotoGridProps {
  initialPhotos: Photo[];
}

/**
 * PhotoGrid with infinite scroll using IntersectionObserver.
 * Features:
 * - Client-side page caching to prevent duplicate fetches
 * - Automatic loading when scrolling near bottom
 * - Search filtering across loaded photos
 * - Error handling with retry
 */
export default function PhotoGrid({ initialPhotos }: PhotoGridProps) {
  const page = useGalleryStore((state) => state.page);
  const incrementPage = useGalleryStore((state) => state.incrementPage);
  const pagesCache = useGalleryStore((state) => state.pagesCache);
  const setPageCache = useGalleryStore((state) => state.setPageCache);
  const searchQuery = useGalleryStore((state) => state.searchQuery);
  const loadFavorites = useGalleryStore((state) => state.loadFavorites);

  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isLoadingRef = useRef(false);

  // Load favorites from localStorage on mount
  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  // Initialize cache with initial photos
  useEffect(() => {
    if (initialPhotos.length > 0 && !pagesCache[1]) {
      setPageCache(1, initialPhotos);
    }
  }, [initialPhotos, setPageCache, pagesCache]);

  // Load a specific page
  const loadPage = useCallback(
    async (pageNum: number) => {
      // Prevent duplicate requests
      if (pagesCache[pageNum] || isLoadingRef.current || !hasMore) {
        return;
      }

      isLoadingRef.current = true;
      setIsLoadingMore(true);
      setError(null);

      try {
        const photos = await fetchPhotosClient(pageNum, 20);

        if (photos.length === 0) {
          setHasMore(false);
        } else {
          setPageCache(pageNum, photos);
        }
      } catch (err) {
        console.error('Failed to load page', pageNum, err);
        setError(err instanceof Error ? err.message : 'Failed to load photos');
      } finally {
        isLoadingRef.current = false;
        setIsLoadingMore(false);
      }
    },
    [pagesCache, setPageCache, hasMore]
  );

  // Load current page when page changes
  useEffect(() => {
    loadPage(page);
  }, [page, loadPage]);

  // Set up IntersectionObserver for infinite scroll
  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isLoadingRef.current && hasMore) {
            incrementPage();
          }
        });
      },
      { rootMargin: '200px' } // Trigger 200px before reaching the sentinel
    );

    const currentSentinel = sentinelRef.current;
    observerRef.current.observe(currentSentinel);

    return () => {
      if (currentSentinel && observerRef.current) {
        observerRef.current.unobserve(currentSentinel);
      }
    };
  }, [incrementPage, hasMore]);

  // Flatten all cached pages into a single array
  const allPhotos = Object.keys(pagesCache)
    .sort((a, b) => Number(a) - Number(b))
    .flatMap((key) => pagesCache[Number(key)]);

  // Filter photos by search query
  const filteredPhotos = searchQuery
    ? allPhotos.filter((photo) =>
        photo.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allPhotos;

  // Retry loading on error
  const handleRetry = () => {
    setError(null);
    setHasMore(true);
    loadPage(page);
  };

  if (allPhotos.length === 0 && !isLoadingMore && !error) {
    return <p className="text-center text-muted py-8">No photos found.</p>;
  }

  return (
    <section>
      {/* Photo grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredPhotos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            priority={index < 10} // Prioritize first 10 images
          />
        ))}
      </div>

      {/* Search results message */}
      {searchQuery && filteredPhotos.length === 0 && (
        <p className="text-center text-muted py-8">
          No photos match &quot;{searchQuery}&quot;
        </p>
      )}

      {/* Loading indicator */}
      {isLoadingMore && (
        <div className="flex justify-center py-8">
          <Spinner size="md" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="py-8">
          <ErrorDisplay
            error={error}
            onRetry={handleRetry}
            title="Failed to load more photos"
          />
        </div>
      )}

      {/* End of results message */}
      {!hasMore && allPhotos.length > 0 && (
        <p className="text-center text-muted py-8">
          You&apos;ve reached the end! ({allPhotos.length} photos loaded)
        </p>
      )}

      {/* Intersection observer sentinel */}
      <div ref={sentinelRef} className="h-8" aria-hidden="true" />
    </section>
  );
}
