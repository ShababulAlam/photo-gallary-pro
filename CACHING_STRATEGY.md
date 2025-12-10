# Caching Strategy Documentation

## Overview

This application implements a **multi-tier caching strategy** to optimize performance, reduce API load, and provide a smooth user experience.

## Caching Layers

### 1. Server-Side Caching (Next.js ISR)

**Where:** Server Components ([`app/page.tsx`](app/page.tsx), [`app/photo/[id]/page.tsx`](app/photo/[id]/page.tsx))

**How:** Next.js `fetch` with `next.revalidate` option

```typescript
const res = await fetch(url, { next: { revalidate: 60 } });
```

**TTL (Time To Live):**
- Gallery page: **60 seconds**
- Photo detail: **120 seconds**

**Benefits:**
- Faster TTFB (Time To First Byte)
- Reduced API calls to JSONPlaceholder
- Automatic cache invalidation via ISR
- Scales horizontally (CDN-friendly)

**Tradeoffs:**
- Data can be up to 60-120s stale
- Initial cache miss is slower
- Requires build-time configuration

---

### 2. Static Generation (SSG)

**Where:** Photo detail pages (first 100)

**How:** `generateStaticParams` in [`app/photo/[id]/page.tsx`](app/photo/[id]/page.tsx)

```typescript
export async function generateStaticParams() {
  return Array.from({ length: 100 }, (_, i) => ({ id: String(i + 1) }));
}
```

**Benefits:**
- Instant load for popular photos (1-100)
- No API call needed at runtime
- Best possible performance

**Tradeoffs:**
- Increases build time
- Only practical for a subset of content

---

### 3. Client-Side Page Cache (In-Memory)

**Where:** Zustand store ([`store/useGalleryStore.ts`](store/useGalleryStore.ts))

**How:** `pagesCache` state object

```typescript
pagesCache: Record<number, Photo[]>; // { 1: [...], 2: [...], ... }
```

**Behavior:**
- Stores loaded pages in memory
- Checked before making new API requests
- Prevents duplicate fetches during infinite scroll

**Benefits:**
- Zero network latency for cached pages
- Smooth back/forward navigation
- Reduces API load

**Tradeoffs:**
- Memory grows with scrolling (mitigate with max page limit)
- Lost on page refresh
- Not shared across tabs

**Cache Invalidation:**
- Cleared when search query changes
- Cleared manually via `clearCache()`

---

### 4. LocalStorage Persistence (Favorites)

**Where:** [`store/useGalleryStore.ts`](store/useGalleryStore.ts), [`lib/utils.ts`](lib/utils.ts)

**How:** `localStorage.setItem` / `getItem`

```typescript
const favorites = getFromLocalStorage<Record<number, boolean>>(
  'photo_gallery_favorites',
  {}
);
```

**Benefits:**
- Survives page refreshes
- Instant optimistic UI updates
- No backend required

**Tradeoffs:**
- Synchronous API (potential blocking)
- Limited to ~5-10MB
- Not shared across devices

---

## Cache Flow Diagrams

### Initial Page Load (Gallery)

```
User visits /
  ↓
Server Component (app/page.tsx)
  ↓
Check Next.js cache (ISR)
  ↓
[HIT] Return cached HTML → Fast TTFB
  OR
[MISS] Fetch from API → Cache for 60s
  ↓
Hydrate client components
  ↓
Load favorites from localStorage
```

### Infinite Scroll

```
User scrolls to bottom
  ↓
IntersectionObserver triggers
  ↓
Increment page number (Zustand)
  ↓
Check client pagesCache[page]
  ↓
[HIT] Render from cache (instant)
  OR
[MISS] Fetch from API → Add to cache
  ↓
Render new photos
```

### Photo Detail Page

```
User clicks photo
  ↓
Navigate to /photo/[id]
  ↓
Check if ID ≤ 100
  ↓
[YES] Serve pre-generated static page (SSG)
  OR
[NO] Server Component
    ↓
    Check Next.js cache (ISR, 120s TTL)
      ↓
      [HIT] Return cached HTML
        OR
      [MISS] Fetch from API → Cache
```

---

## Performance Impact

### Metrics (Estimated)

| Scenario                  | Without Cache | With Cache | Improvement |
|---------------------------|---------------|------------|-------------|
| Initial page load         | 800ms         | 200ms      | **4x faster** |
| Scrolling (cached page)   | 300ms         | 0ms        | **Instant** |
| Photo detail (1-100)      | 500ms         | 100ms      | **5x faster** |
| Favorite toggle           | 200ms         | 0ms        | **Instant** |

---

## Cache Invalidation Rules

### Server Cache (ISR)
- **Time-based:** Automatically after TTL expires
- **On-demand:** Via `revalidatePath()` or `revalidateTag()` (not implemented)

### Client Cache
- **Search:** Cleared when `searchQuery` changes
- **Manual:** `clearCache()` action
- **Page refresh:** All in-memory cache lost

### LocalStorage
- **Manual only:** User must clear browser data

---

## Production Considerations

### 1. Memory Limits
**Problem:** Infinite scroll can load hundreds of pages into memory.

**Solution:**
```typescript
// Limit to last 10 pages
if (Object.keys(pagesCache).length > 10) {
  const oldestPage = Math.min(...Object.keys(pagesCache).map(Number));
  delete pagesCache[oldestPage];
}
```

### 2. Cache Busting
**Problem:** Stale data after backend updates.

**Solution:**
- Use shorter TTL (30s vs 60s)
- Implement webhook-triggered revalidation
- Add "Refresh" button for manual invalidation

### 3. CDN Layer
**Recommendation:** Deploy to Vercel/Netlify for edge caching

```
User → CDN (edge cache) → Next.js server cache → API
```

### 4. API Rate Limits
**Problem:** JSONPlaceholder has rate limits.

**Solution:**
- Increase TTL
- Implement exponential backoff
- Add request queuing

---

## A/B Testing Ideas

1. **TTL Comparison:** Test 30s vs 60s vs 120s revalidation
2. **Page Cache Size:** Test max 5 vs 10 vs 20 pages
3. **Prefetching:** Test eager vs lazy link prefetching
4. **Image Loading:** Test priority counts (5 vs 10 vs 20)

---

## Monitoring & Analytics

### Recommended Metrics

```typescript
// Cache hit rate
const hitRate = cacheHits / (cacheHits + cacheMisses);

// Average load time
performance.measure('page-load', 'start', 'end');

// Memory usage
performance.memory.usedJSHeapSize;
```

### Tools
- **Next.js Analytics:** Built-in Vercel analytics
- **Custom Events:** Track cache hits/misses
- **Sentry:** Monitor error rates
- **Lighthouse:** Core Web Vitals

---

## Conclusion

This multi-tier caching strategy balances:
- **Performance** (fast loads)
- **Freshness** (reasonably up-to-date)
- **Cost** (reduced API calls)
- **UX** (instant interactions)

The tradeoffs are documented and can be tuned based on real-world metrics and user behavior.
