import { Photo } from "../types/photo";

const API_URL = "https://jsonplaceholder.typicode.com/photos";

/**
 * Fetches a paginated list of photos with server-side caching.
 * Cache strategy: Revalidate every 60 seconds (ISR).
 * This reduces load on the API and improves TTFB for subsequent requests.
 */
export async function fetchPhotos(page = 1, limit = 20): Promise<Photo[]> {
  const url = `${API_URL}?_page=${page}&_limit=${limit}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch photos: ${res.status} ${res.statusText}`);
    }

    const data: Photo[] = await res.json();
    return data;
  } catch (error) {
    console.error('Error fetching photos:', error);
    throw error;
  }
}

/**
 * Fetches a single photo by ID with server-side caching.
 * Cache strategy: Revalidate every 120 seconds (photos rarely change).
 */
export async function fetchPhotoById(id: number): Promise<Photo> {
  const url = `${API_URL}/${id}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 120 },
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch photo: ${res.status} ${res.statusText}`);
    }

    const data: Photo = await res.json();
    return data;
  } catch (error) {
    console.error(`Error fetching photo ${id}:`, error);
    throw error;
  }
}

/**
 * Client-side fetch for photos (used in infinite scroll).
 * No Next.js cache - relies on Zustand page cache.
 */
export async function fetchPhotosClient(page = 1, limit = 20): Promise<Photo[]> {
  const url = `${API_URL}?_page=${page}&_limit=${limit}`;

  const res = await fetch(url, {
    cache: 'no-store', // Force fresh data on client
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch photos: ${res.status} ${res.statusText}`);
  }

  return res.json();
}
