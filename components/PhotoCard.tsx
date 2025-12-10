'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Photo } from '../types/photo';
import { useGalleryStore } from '../store/useGalleryStore';

interface PhotoCardProps {
  photo: Photo;
  priority?: boolean;
}

/**
 * PhotoCard component with optimistic favorite toggle.
 * Uses next/image for optimization and lazy loading.
 */
export default function PhotoCard({ photo, priority = false }: PhotoCardProps) {
  const toggleFavorite = useGalleryStore((state) => state.toggleFavorite);
  const isFav = useGalleryStore((state) => !!state.favorites[photo.id]);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation when clicking favorite
    toggleFavorite(photo.id);
  };

  return (
    <article className="relative group">
      <Link href={`/photo/${photo.id}`} prefetch={false}>
        <div className="relative aspect-square overflow-hidden rounded-md bg-gray-100">
          <Image
            src={photo.thumbnailUrl}
            alt={photo.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
            priority={priority}
          />

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
        </div>
      </Link>

      {/* Favorite button */}
      <button
        onClick={handleFavoriteClick}
        aria-pressed={isFav}
        className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow z-10"
        title={isFav ? 'Unfavorite' : 'Favorite'}
      >
        <span className="text-xl leading-none" aria-hidden="true">
          {isFav ? '❤️' : '🤍'}
        </span>
        <span className="sr-only">
          {isFav ? 'Remove from favorites' : 'Add to favorites'}
        </span>
      </button>

      {/* Photo title */}
      <h3 className="mt-2 text-sm line-clamp-2 text-gray-700" title={photo.title}>
        {photo.title}
      </h3>
    </article>
  );
}
