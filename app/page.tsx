import { Suspense } from 'react';
import { fetchPhotos } from '../lib/api';
import PhotoGrid from '../components/PhotoGrid';
import SearchBar from '../components/SearchBar';
import { PhotoGridSkeleton } from '../components/Loader';
import { ErrorDisplay } from '../components/ErrorBoundary';

/**
 * Main gallery page (Server Component).
 * Fetches initial photos server-side with caching for optimal TTFB.
 * Passes initial data to client component for hydration and infinite scroll.
 */
export default async function HomePage() {
  let initialPhotos;
  let error = null;

  try {
    initialPhotos = await fetchPhotos(1, 20);
  } catch (err) {
    console.error('Failed to fetch initial photos:', err);
    error = err instanceof Error ? err.message : 'Failed to load photos';
  }

  if (error) {
    return (
      <div className="py-8">
        <ErrorDisplay
          error={error}
          title="Failed to load gallery"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Browse Photos
          </h2>
          <p className="text-sm text-muted mt-1">
            Infinite scroll • Client-side caching • Optimistic favorites
          </p>
        </div>
        <SearchBar />
      </div>

      {/* Photo grid with suspense boundary */}
      <Suspense fallback={<PhotoGridSkeleton count={20} />}>
        <PhotoGrid initialPhotos={initialPhotos || []} />
      </Suspense>
    </div>
  );
}

/**
 * Enable ISR with revalidation
 * This ensures the page is regenerated every 60 seconds
 */
export const revalidate = 60;
