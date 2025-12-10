import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { fetchPhotoById } from '../../../lib/api';
import { LoadingOverlay } from '../../../components/Loader';
import { ErrorDisplay } from '../../../components/ErrorBoundary';

interface PhotoPageProps {
  params: {
    id: string;
  };
}

/**
 * Photo detail page (Server Component).
 * Shows full-size image with metadata.
 * Uses ISR with 120s revalidation for optimal caching.
 */
export default async function PhotoDetailPage({ params }: PhotoPageProps) {
  const id = Number(params.id);

  if (isNaN(id)) {
    return (
      <ErrorDisplay
        error="Invalid photo ID"
        title="Photo not found"
      />
    );
  }

  let photo;
  let error = null;

  try {
    photo = await fetchPhotoById(id);
  } catch (err) {
    console.error(`Failed to fetch photo ${id}:`, err);
    error = err instanceof Error ? err.message : 'Failed to load photo';
  }

  if (error) {
    return (
      <div className="py-8">
        <ErrorDisplay
          error={error}
          title="Failed to load photo"
        />
        <div className="text-center mt-4">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            ← Back to gallery
          </Link>
        </div>
      </div>
    );
  }

  if (!photo) {
    return (
      <ErrorDisplay
        error="Photo not found"
        title="Oops!"
      />
    );
  }

  return (
    <Suspense fallback={<LoadingOverlay message="Loading photo..." />}>
      <article className="max-w-4xl mx-auto">
        {/* Back button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4 transition-colors"
        >
          <span>←</span>
          <span>Back to gallery</span>
        </Link>

        {/* Photo title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4 capitalize">
          {photo.title}
        </h1>

        {/* Full-size image */}
        <div className="relative w-full aspect-square bg-gray-100 rounded-lg overflow-hidden shadow-lg">
          <Image
            src={photo.url}
            alt={photo.title}
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-contain"
            priority
          />
        </div>

        {/* Metadata */}
        <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-3 text-gray-900">Details</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="font-medium text-gray-500">Photo ID</dt>
              <dd className="text-gray-900">{photo.id}</dd>
            </div>
            <div>
              <dt className="font-medium text-gray-500">Album ID</dt>
              <dd className="text-gray-900">{photo.albumId}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-medium text-gray-500">Title</dt>
              <dd className="text-gray-900 capitalize">{photo.title}</dd>
            </div>
          </dl>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex gap-4">
          {id > 1 && (
            <Link
              href={`/photo/${id - 1}`}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              ← Previous
            </Link>
          )}
          <Link
            href={`/photo/${id + 1}`}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors ml-auto"
          >
            Next →
          </Link>
        </div>
      </article>
    </Suspense>
  );
}

/**
 * Enable ISR with revalidation
 */
export const revalidate = 120;

/**
 * Generate static params for first 100 photos
 * This enables SSG for the most commonly accessed photos
 */
export async function generateStaticParams() {
  // Generate static pages for first 100 photos
  return Array.from({ length: 100 }, (_, i) => ({
    id: String(i + 1),
  }));
}
