# Interview Guide - Photo Gallery Pro

## 30-Second Elevator Pitch

> "I built a production-grade photo gallery using Next.js 14 with the App Router. The key focus was implementing a smart caching strategy: server-side ISR with 60-second revalidation for initial loads, and client-side in-memory caching to prevent duplicate API calls during infinite scroll. I used Zustand for lightweight state management, next/image for optimal image loading with priority hints, and implemented optimistic UI for favorites with localStorage persistence. The result is a fast, scalable gallery that balances performance with data freshness."

---

## Technical Deep Dives

### 1. Caching Strategy (Most Important)

**Question: "How did you implement caching?"**

**Answer:**
> "I used a multi-tier approach:
>
> **Server-side**: Next.js ISR with `fetch` cache and `revalidate: 60`. This caches responses at the server/CDN layer, reducing API calls and improving TTFB. I chose 60 seconds as a balance between freshness and performance.
>
> **Client-side**: Zustand store with a `pagesCache` object keyed by page number. Before fetching, I check if the page exists in cache. This prevents duplicate requests when scrolling back and forth.
>
> **Persistence**: Favorites use localStorage for instant updates that survive page refreshes.
>
> **Tradeoffs**: The 60s TTL means data can be slightly stale, but it dramatically reduces load. Client cache grows with scrolling, so in production I'd limit it to the last 10-20 pages."

---

### 2. Infinite Scroll Implementation

**Question: "How does your infinite scroll work?"**

**Answer:**
> "I used IntersectionObserver with a sentinel element at the bottom of the grid. When the sentinel enters the viewport (with a 200px rootMargin for prefetching), it increments the page number in Zustand.
>
> **Key challenge**: Preventing duplicate fetches. I use a `useRef` flag to track loading state and check the cache before fetching. The observer is cleaned up properly in the useEffect return to avoid memory leaks.
>
> **Edge cases handled**:
> - Fast scrolling: Rate-limited by the loading flag
> - End of results: Set `hasMore` to false when API returns empty array
> - Errors: Display retry button and preserve scroll position"

**Code snippet to show:**
```typescript
useEffect(() => {
  observerRef.current = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !isLoadingRef.current) {
      incrementPage();
    }
  }, { rootMargin: '200px' });
  // ...
}, []);
```

---

### 3. State Management Choice

**Question: "Why Zustand over Redux?"**

**Answer:**
> "I chose Zustand for three reasons:
>
> 1. **Bundle size**: ~1KB vs Redux's ~20KB - matters for Core Web Vitals
> 2. **Simplicity**: No boilerplate, actions, or reducers. Just a hook with state and updaters
> 3. **Performance**: Granular selectors prevent unnecessary re-renders
>
> For this project's scope (UI state, search, pagination), Zustand provides everything needed without the complexity. If we added features like undo/redo, time-travel debugging, or complex middleware, Redux Toolkit would be worth considering."

---

### 4. Image Optimization

**Question: "How did you optimize images?"**

**Answer:**
> "I used next/image with a few strategies:
>
> **Priority loading**: First 10 images get `priority={true}` to load eagerly and improve LCP (Largest Contentful Paint).
>
> **Lazy loading**: Remaining images load on-demand as they approach the viewport, reducing initial bundle size.
>
> **Responsive sizes**: I specified the `sizes` prop to serve appropriate image sizes for each breakpoint. For example, mobile gets 50vw, desktop gets 25vw.
>
> **Layout shift prevention**: Using `fill` with aspect-ratio containers prevents CLS (Cumulative Layout Shift).
>
> **Result**: This should achieve LCP < 2.5s and CLS < 0.1."

---

### 5. Optimistic UI

**Question: "Explain your optimistic UI implementation."**

**Answer:**
> "When users click the favorite button, I update the Zustand store immediately before any network request. The UI reflects the change instantly, creating a snappy experience.
>
> I persist to localStorage synchronously, so favorites survive page refreshes. If this were a real backend, I'd:
>
> 1. Update UI immediately (optimistic)
> 2. Send API request in background
> 3. Revert on failure with a toast notification
>
> **Tradeoff**: localStorage is synchronous, which could block the main thread with large datasets. For production, I'd consider IndexedDB or a debounced batch write."

---

### 6. Search with Debounce

**Question: "How did you implement search?"**

**Answer:**
> "I implemented a 300ms debounced search to avoid excessive filtering while typing. The debounce happens at the input level, then updates the Zustand search query.
>
> **Flow**:
> 1. User types → Update local `inputValue` state
> 2. Debounced function fires after 300ms → Update global `searchQuery`
> 3. PhotoGrid filters from cached pages
>
> **Why client-side?** JSONPlaceholder doesn't support search params, so I filter locally. I show a message: 'Searching locally — results limited to loaded items'.
>
> **For production**: If the API supported search, I'd fetch from a search endpoint instead, with request deduplication using SWR or React Query."

---

### 7. Performance Monitoring

**Question: "How would you monitor this in production?"**

**Answer:**
> "I'd track:
>
> **Core Web Vitals**:
> - LCP (Largest Contentful Paint): Should be < 2.5s
> - FID (First Input Delay): Should be < 100ms
> - CLS (Cumulative Layout Shift): Should be < 0.1
>
> **Custom metrics**:
> - Cache hit rate: `cacheHits / totalRequests`
> - Average photos per session
> - Search usage and empty result rate
>
> **Tools**:
> - Vercel Analytics (built-in Next.js support)
> - Sentry for error tracking
> - Custom events for cache hits/misses
>
> I'd also set up A/B tests for TTL values (30s vs 60s vs 120s) to find the optimal balance."

---

### 8. Error Handling

**Question: "How do you handle errors?"**

**Answer:**
> "I handle errors at three levels:
>
> **1. Server Component**: Try-catch around fetches, render ErrorDisplay component if failed
>
> **2. Client Component**: State-based error tracking with retry functionality
>
> **3. Network Failures**: Graceful degradation - show cached data with a 'stale' indicator
>
> Each error display includes:
> - Clear error message
> - Retry button (where applicable)
> - Navigation back to working state
>
> I also log errors to console for debugging and would send them to Sentry in production."

---

### 9. Accessibility

**Question: "Did you consider accessibility?"**

**Answer:**
> "Yes, several things:
>
> - **ARIA labels**: All buttons and inputs have proper labels
> - **Keyboard navigation**: Works throughout (tab, enter, etc.)
> - **Focus management**: Visible focus indicators on all interactive elements
> - **Alt text**: All images have descriptive alt text
> - **Reduced motion**: Respect `prefers-reduced-motion` media query
> - **Semantic HTML**: Proper use of article, section, button tags
>
> I also ensured color contrast meets WCAG AA standards (4.5:1 for normal text)."

---

### 10. Testing Strategy

**Question: "How would you test this?"**

**Answer:**
> "I'd implement three levels:
>
> **Unit tests** (Jest):
> - API helpers: Mock fetch, test error handling
> - Utils: Test debounce, localStorage helpers
> - Pure functions: Cache logic
>
> **Component tests** (React Testing Library):
> - PhotoCard: Renders correctly, favorite toggle works
> - SearchBar: Debounce behavior, clear button
> - PhotoGrid: Initial render, loading states
>
> **Integration tests**:
> - Mock IntersectionObserver
> - Test infinite scroll triggering
> - Verify cache prevents duplicate fetches
>
> **E2E tests** (Playwright):
> - Full user flow: load gallery → scroll → search → click photo
> - Visual regression tests for layout
>
> I didn't implement tests here due to time constraints, but I structured code to be testable (pure functions, dependency injection)."

---

## Advanced Problem-Solving Examples

### Problem 1: Preventing Duplicate Fetches While Scrolling Fast

**Solution:**
```typescript
const isLoadingRef = useRef(false);

const loadPage = async (page) => {
  if (pagesCache[page] || isLoadingRef.current) return;

  isLoadingRef.current = true;
  try {
    const data = await fetchPhotosClient(page);
    setPageCache(page, data);
  } finally {
    isLoadingRef.current = false;
  }
};
```

**Explanation:** Check both cache and loading state before fetching. Use ref instead of state to avoid re-render delays.

---

### Problem 2: Search + Infinite Scroll Combo

**Solution:** Clear cache when search query changes to force fresh results.

```typescript
const debouncedSearch = debounce((value: string) => {
  setSearchQuery(value);
  if (value.trim()) {
    clearCache(); // Reset pages
  }
}, 300);
```

**Alternative:** Keep separate caches per search query: `searchCache[query][page]`

---

### Problem 3: Memory Growth from Infinite Scroll

**Solution (not implemented, but explain):**
```typescript
const MAX_CACHED_PAGES = 10;

const setPageCache = (page, photos) => {
  const newCache = { ...pagesCache, [page]: photos };

  if (Object.keys(newCache).length > MAX_CACHED_PAGES) {
    const oldest = Math.min(...Object.keys(newCache).map(Number));
    delete newCache[oldest];
  }

  set({ pagesCache: newCache });
};
```

---

## Questions to Ask the Interviewer

1. "What's your current approach to caching in the Next.js apps you maintain?"
2. "Do you use any specific performance monitoring tools beyond Lighthouse?"
3. "How do you balance feature velocity with technical debt in your team?"
4. "What's the most challenging performance issue you've solved recently?"

---

## Red Flags to Avoid

❌ "I chose this tech because it's popular"
✅ "I chose Zustand because of its small bundle size and our simple state needs"

❌ "The API was slow so I made the cache TTL really long"
✅ "I balanced TTL at 60s - short enough for freshness, long enough to reduce load"

❌ "I didn't have time for tests"
✅ "I structured the code to be testable with pure functions and would add tests in the next sprint"

❌ "I just used the default settings"
✅ "I tuned the IntersectionObserver rootMargin to 200px after testing different values"

---

## Closing Statement

> "This project demonstrates my ability to build production-ready React applications with a focus on performance, caching strategies, and user experience. I'm comfortable with both server and client components in Next.js, understand the tradeoffs of different state management solutions, and can articulate my technical decisions clearly. I'm excited to bring these skills to your team and continue learning."

---

## Code Walkthrough Order (If Asked to Show Code)

1. **Start with architecture** - Show folder structure
2. **Caching strategy** - [`lib/api.ts`](lib/api.ts) + [`store/useGalleryStore.ts`](store/useGalleryStore.ts)
3. **Server/Client split** - [`app/page.tsx`](app/page.tsx) (server) vs [`components/PhotoGrid.tsx`](components/PhotoGrid.tsx) (client)
4. **Infinite scroll** - IntersectionObserver in [`PhotoGrid.tsx`](components/PhotoGrid.tsx)
5. **Optimistic UI** - Favorite toggle in [`PhotoCard.tsx`](components/PhotoCard.tsx)
6. **Performance** - Image optimization and priority loading

---

**Good luck with your interview! 🚀**
