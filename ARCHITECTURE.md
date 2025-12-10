# Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NEXT.JS APPLICATION                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────┐         ┌──────────────────────┐     │
│  │  SERVER COMPONENTS   │         │  CLIENT COMPONENTS   │     │
│  ├──────────────────────┤         ├──────────────────────┤     │
│  │                      │         │                      │     │
│  │  app/page.tsx        │────────▶│  PhotoGrid.tsx       │     │
│  │  (Gallery)           │  hydra- │  - Infinite scroll   │     │
│  │                      │   tion  │  - IntersectionObs.  │     │
│  │  - Fetch initial     │         │                      │     │
│  │    photos (ISR)      │         │  PhotoCard.tsx       │     │
│  │  - 60s revalidate    │         │  - Image display     │     │
│  │                      │         │  - Favorite toggle   │     │
│  ├──────────────────────┤         │                      │     │
│  │                      │         │  SearchBar.tsx       │     │
│  │  app/photo/[id]/     │         │  - Debounced input   │     │
│  │  page.tsx            │         │  - 300ms delay       │     │
│  │  (Detail)            │         │                      │     │
│  │                      │         └──────────┬───────────┘     │
│  │  - Fetch single      │                    │                 │
│  │    photo (ISR)       │                    │                 │
│  │  - 120s revalidate   │                    │                 │
│  │  - SSG (first 100)   │                    │                 │
│  │                      │                    │                 │
│  └──────────────────────┘                    ▼                 │
│                                  ┌──────────────────────┐      │
│                                  │   ZUSTAND STORE      │      │
│                                  ├──────────────────────┤      │
│                                  │                      │      │
│                                  │  State:              │      │
│                                  │  - searchQuery       │      │
│                                  │  - page              │      │
│                                  │  - pagesCache {}     │      │
│                                  │  - favorites {}      │      │
│                                  │  - isLoading         │      │
│                                  │  - error             │      │
│                                  │                      │      │
│                                  │  Actions:            │      │
│                                  │  - setSearchQuery()  │      │
│                                  │  - incrementPage()   │      │
│                                  │  - setPageCache()    │      │
│                                  │  - toggleFavorite()  │      │
│                                  │                      │      │
│                                  └──────────┬───────────┘      │
│                                             │                  │
│                                             ▼                  │
│                                  ┌──────────────────────┐      │
│                                  │   LOCALSTORAGE       │      │
│                                  ├──────────────────────┤      │
│                                  │                      │      │
│                                  │  photo_gallery_      │      │
│                                  │  favorites:          │      │
│                                  │  { 1: true, ... }    │      │
│                                  │                      │      │
│                                  └──────────────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CACHING LAYERS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  NEXT.JS FETCH CACHE (Server)                            │  │
│  │  - ISR with revalidate: 60s (gallery) / 120s (detail)    │  │
│  │  - Cached at server/CDN layer                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                │                                │
│                                ▼                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  IN-MEMORY PAGE CACHE (Client)                           │  │
│  │  - pagesCache: { 1: [...], 2: [...], ... }              │  │
│  │  - Prevents duplicate API calls                          │  │
│  │  - Cleared on search query change                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   JSONPLACEHOLDER API                            │
│                   https://jsonplaceholder.typicode.com/photos    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Initial Page Load

```
User navigates to /
       │
       ▼
┌──────────────────┐
│ app/page.tsx     │  (Server Component)
│ (Server)         │
└────────┬─────────┘
         │
         │ fetch with { next: { revalidate: 60 } }
         │
         ▼
┌──────────────────┐
│ Next.js Cache    │
│ Check            │
└────────┬─────────┘
         │
         ├─── Cache HIT ──────▶ Return cached HTML (fast!)
         │
         └─── Cache MISS ──────▶ Fetch from API
                                 │
                                 ▼
                           Cache for 60s
                                 │
                                 ▼
                           Return HTML
                                 │
                                 ▼
┌──────────────────────────────────────┐
│ Browser receives HTML with           │
│ initial 20 photos                    │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────┐
│ PhotoGrid.tsx    │  (Client Component)
│ hydrates         │
└────────┬─────────┘
         │
         ▼
Load favorites from localStorage
         │
         ▼
Display photos + setup IntersectionObserver
```

---

### 2. Infinite Scroll Flow

```
User scrolls to bottom
         │
         ▼
┌─────────────────────────┐
│ IntersectionObserver    │
│ detects sentinel        │
│ (200px before edge)     │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ incrementPage()         │
│ (Zustand action)        │
└────────┬────────────────┘
         │
         ▼
Check pagesCache[page]
         │
         ├─── Cache HIT ──────▶ Render from cache (instant!)
         │
         └─── Cache MISS ──────▶ Set isLoading = true
                                 │
                                 ▼
                           fetchPhotosClient(page)
                                 │
                                 ▼
                           ┌─────────────────────┐
                           │ JSONPlaceholder API │
                           │ ?_page=2&_limit=20  │
                           └──────────┬──────────┘
                                      │
                                      ▼
                           ┌─────────────────────┐
                           │ setPageCache(page)  │
                           │ pagesCache[2] = [...] │
                           └──────────┬──────────┘
                                      │
                                      ▼
                           Set isLoading = false
                                      │
                                      ▼
                           Render new photos
```

---

### 3. Search Flow

```
User types "sunset" in search bar
         │
         ▼
┌─────────────────────────┐
│ SearchBar.tsx           │
│ onChange event          │
└────────┬────────────────┘
         │
         ▼
Update local inputValue state
         │
         ▼
┌─────────────────────────┐
│ Debounce (300ms)        │
│ Wait for typing to stop │
└────────┬────────────────┘
         │
         ▼
setSearchQuery("sunset")
clearCache()  // Reset page cache
         │
         ▼
┌─────────────────────────┐
│ PhotoGrid.tsx           │
│ Re-renders              │
└────────┬────────────────┘
         │
         ▼
Filter allPhotos by query:
photos.filter(p =>
  p.title.includes("sunset")
)
         │
         ▼
Display filtered results
```

---

### 4. Favorite Toggle Flow (Optimistic UI)

```
User clicks heart icon on Photo #42
         │
         ▼
┌──────────────────────────────┐
│ PhotoCard.tsx                │
│ handleFavoriteClick()        │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ toggleFavorite(42)           │
│ (Zustand action)             │
└────────┬─────────────────────┘
         │
         ▼
Update state IMMEDIATELY (optimistic):
favorites[42] = !favorites[42]
         │
         ├────────────────────────────┐
         │                            │
         ▼                            ▼
┌─────────────────┐      ┌──────────────────────┐
│ UI updates      │      │ saveToLocalStorage() │
│ instantly       │      │ (sync)               │
│ ❤️ → 🤍         │      └──────────────────────┘
└─────────────────┘                  │
                                     ▼
                          ┌──────────────────────┐
                          │ localStorage:        │
                          │ photo_gallery_       │
                          │ favorites            │
                          │ { 42: true, ... }    │
                          └──────────────────────┘
                                     │
                                     ▼
                          Persists across refreshes
```

---

## Component Hierarchy

```
RootLayout (app/layout.tsx)
│
├── Header
│   └── "📸 Photo Gallery Pro"
│
├── Main Content
│   │
│   ├── Gallery Page (app/page.tsx) [Server]
│   │   │
│   │   ├── Search Bar Section
│   │   │   └── SearchBar [Client]
│   │   │       └── Input (debounced)
│   │   │
│   │   └── PhotoGrid [Client]
│   │       │
│   │       ├── PhotoCard [Client] (×N)
│   │       │   ├── Image (next/image)
│   │       │   ├── Favorite Button
│   │       │   └── Title
│   │       │
│   │       ├── Spinner (loading)
│   │       ├── ErrorDisplay (if error)
│   │       └── Sentinel (IntersectionObserver)
│   │
│   └── Photo Detail Page (app/photo/[id]/page.tsx) [Server]
│       │
│       ├── Back Button
│       ├── Title
│       ├── Full Image (next/image, priority)
│       ├── Metadata Card
│       │   ├── Photo ID
│       │   ├── Album ID
│       │   └── Title
│       └── Navigation (Previous/Next)
│
└── Footer
    └── "Built with Next.js 14..."
```

---

## State Management Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ZUSTAND STORE                             │
│                 (useGalleryStore.ts)                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  UI STATE                                                    │
│  ├── searchQuery: string                                    │
│  ├── page: number                                           │
│  ├── isLoading: boolean                                     │
│  ├── error: string | null                                   │
│  └── selectedPhotoId: number | null                         │
│                                                              │
│  CACHE STATE                                                 │
│  └── pagesCache: Record<number, Photo[]>                    │
│      Example: { 1: [photo1, ...], 2: [photo21, ...] }      │
│                                                              │
│  PERSISTENT STATE (synced with localStorage)                │
│  └── favorites: Record<number, boolean>                     │
│      Example: { 42: true, 108: true }                       │
│                                                              │
│  ACTIONS                                                     │
│  ├── setSearchQuery(q: string)                             │
│  ├── setPage(p: number)                                     │
│  ├── incrementPage()                                        │
│  ├── resetPage()                                            │
│  ├── setPageCache(page: number, photos: Photo[])           │
│  ├── clearCache()                                           │
│  ├── toggleFavorite(id: number)                            │
│  ├── loadFavorites() // from localStorage                   │
│  ├── setIsLoading(loading: boolean)                        │
│  ├── setError(error: string | null)                        │
│  └── setSelectedPhotoId(id: number | null)                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## API Integration

```
┌──────────────────────────────────────────────────────────┐
│                   lib/api.ts                              │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  fetchPhotos(page, limit)                                │
│  ├── URL: /photos?_page=X&_limit=Y                      │
│  ├── Cache: { next: { revalidate: 60 } }                │
│  ├── Used by: Server Components (app/page.tsx)          │
│  └── Returns: Photo[]                                    │
│                                                           │
│  fetchPhotoById(id)                                      │
│  ├── URL: /photos/{id}                                   │
│  ├── Cache: { next: { revalidate: 120 } }               │
│  ├── Used by: Server Components (app/photo/[id])        │
│  └── Returns: Photo                                      │
│                                                           │
│  fetchPhotosClient(page, limit)                          │
│  ├── URL: /photos?_page=X&_limit=Y                      │
│  ├── Cache: 'no-store' (no Next.js cache)               │
│  ├── Used by: Client Components (PhotoGrid)             │
│  └── Returns: Photo[]                                    │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## Caching Strategy Summary

```
┌────────────────────────────────────────────────────────────┐
│                    CACHING LAYERS                           │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 1: NEXT.JS ISR (Server)                             │
│  ├── Location: Next.js fetch cache                         │
│  ├── TTL: 60s (gallery) / 120s (detail)                    │
│  ├── Scope: All users                                      │
│  └── Invalidation: Time-based (ISR)                        │
│                                                             │
│  Layer 2: STATIC GENERATION (Build time)                   │
│  ├── Location: Pre-generated HTML                          │
│  ├── TTL: Until next build                                 │
│  ├── Scope: First 100 photos                               │
│  └── Invalidation: Manual rebuild                          │
│                                                             │
│  Layer 3: CLIENT PAGE CACHE (In-memory)                    │
│  ├── Location: Zustand store (pagesCache)                  │
│  ├── TTL: Until page refresh                               │
│  ├── Scope: Per-user, per-session                          │
│  └── Invalidation: Search query change, clearCache()       │
│                                                             │
│  Layer 4: LOCALSTORAGE (Persistent)                        │
│  ├── Location: Browser localStorage                        │
│  ├── TTL: Forever (until cleared)                          │
│  ├── Scope: Per-user, per-browser                          │
│  └── Invalidation: Manual only                             │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

---

## Performance Optimization Points

```
┌─────────────────────────────────────────────────────────┐
│               OPTIMIZATION STRATEGIES                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  IMAGE LOADING                                           │
│  ├── next/image automatic optimization                  │
│  ├── Priority: true (first 10 images)                   │
│  ├── Lazy loading (remaining images)                    │
│  ├── Responsive sizes per breakpoint                    │
│  └── WebP format (automatic)                            │
│                                                          │
│  CODE SPLITTING                                          │
│  ├── Route-based (automatic)                            │
│  ├── Component-level (dynamic imports)                  │
│  └── Tree shaking (remove unused code)                  │
│                                                          │
│  RENDERING                                               │
│  ├── Server Components (initial HTML)                   │
│  ├── Streaming (Suspense boundaries)                    │
│  ├── Hydration (minimal client JS)                      │
│  └── Granular selectors (prevent re-renders)            │
│                                                          │
│  CACHING                                                 │
│  ├── ISR (reduce API calls)                             │
│  ├── Client cache (instant navigation)                  │
│  ├── Image cache (browser + CDN)                        │
│  └── localStorage (persistent data)                     │
│                                                          │
│  NETWORK                                                 │
│  ├── Prefetching (on link hover)                        │
│  ├── IntersectionObserver (scroll prediction)           │
│  ├── Debouncing (reduce requests)                       │
│  └── Error retry (resilience)                           │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Error Handling Flow

```
Error occurs
     │
     ├─── Server Component Error
     │    │
     │    ├─── Fetch fails
     │    │    └─► ErrorDisplay component
     │    │        ├── User-friendly message
     │    │        └── No retry (static page)
     │    │
     │    └─── Invalid ID
     │         └─► "Photo not found" message
     │
     └─── Client Component Error
          │
          ├─── Network error
          │    └─► ErrorDisplay with retry button
          │        ├── User clicks retry
          │        └─► Re-fetch data
          │
          └─── localStorage error
               └─► Fallback to empty state
                   └─► Log error to console
```

---

This architecture ensures:
- ✅ Separation of concerns (Server/Client)
- ✅ Optimal caching strategy
- ✅ Excellent performance (Core Web Vitals)
- ✅ Resilient error handling
- ✅ Scalable state management
- ✅ Type safety throughout
