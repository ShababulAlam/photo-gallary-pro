# Photo Gallery Pro 📸

A production-grade Next.js photo gallery demonstrating advanced React patterns, caching strategies, and performance optimization.

## ✨ Features

- **Infinite Scroll**: Smooth, automatic loading of photos as you scroll
- **Smart Caching**: Multi-layer caching strategy (Server ISR + Client in-memory)
- **Optimistic UI**: Instant favorite toggling with localStorage persistence
- **Debounced Search**: Client-side search with 300ms debounce
- **Image Optimization**: Lazy loading, priority hints, and responsive images via `next/image`
- **Accessibility**: ARIA labels, keyboard navigation, focus management
- **Error Handling**: Graceful error states with retry functionality
- **TypeScript**: Full type safety throughout
- **Responsive Design**: Mobile-first approach with Tailwind CSS

## 🏗️ Architecture

### Folder Structure

```
/app
  /photo/[id]
    page.tsx          # Photo detail page (Server Component)
  layout.tsx          # Root layout
  page.tsx            # Main gallery (Server Component)
  globals.css         # Global styles
/components
  PhotoGrid.tsx       # Infinite scroll grid (Client)
  PhotoCard.tsx       # Individual photo card (Client)
  SearchBar.tsx       # Debounced search (Client)
  Loader.tsx          # Loading skeletons
  ErrorBoundary.tsx   # Error display
/lib
  api.ts              # API helpers with caching
  utils.ts            # Utility functions
/store
  useGalleryStore.ts  # Zustand state management
/types
  photo.ts            # TypeScript interfaces
```

### Component Strategy

- **Server Components**: Initial data fetching (pages)
- **Client Components**: Interactive UI (grid, search, favorites)
- **Separation of Concerns**: Clear boundary between server and client logic

## 🚀 Caching Strategy

### Server-Side Caching (ISR)

- **Gallery Page**: 60s revalidation
- **Photo Detail**: 120s revalidation
- **First 100 photos**: Pre-generated at build time (SSG)

```typescript
// Example: Server-side fetch with ISR
const res = await fetch(url, { next: { revalidate: 60 } });
```

### Client-Side Caching

- **Page Cache**: In-memory cache via Zustand (prevents duplicate API calls)
- **Favorites**: localStorage persistence for instant updates
- **Search Results**: Filtered from cached pages

**Tradeoffs:**
- **TTL (60s/120s)**: Balances freshness vs. performance. Shorter TTL = more server load.
- **Memory Usage**: Client cache grows with scrolling. Consider limiting max pages in production.
- **localStorage**: Synchronous API; falls back gracefully if unavailable.

## 🎯 Performance Optimizations

### Image Loading

1. **Priority Loading**: First 10 images load eagerly
2. **Lazy Loading**: Remaining images load on-demand
3. **Responsive Sizes**: Optimized for each viewport
4. **Placeholder**: Prevents Cumulative Layout Shift (CLS)

```tsx
<Image
  src={photo.thumbnailUrl}
  priority={index < 10}  // First 10 images
  sizes="(max-width: 640px) 50vw, 25vw"
/>
```

### Infinite Scroll

- **IntersectionObserver**: Triggers load 200px before sentinel
- **Debounced Loading**: Prevents rapid-fire requests
- **Loading State Tracking**: Prevents duplicate fetches

### Search Optimization

- **Debounce (300ms)**: Reduces unnecessary filtering
- **Client-side**: No additional network requests
- **Cache Invalidation**: Clears cache on new search

## 🛠️ Technologies

- **Next.js 14** - App Router with Server Components
- **TypeScript** - Full type safety
- **Zustand** - Lightweight state management
- **Tailwind CSS** - Utility-first styling
- **JSONPlaceholder** - Mock API (5000 photos)

## 📦 Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit [http://localhost:3000](http://localhost:3000)

## 🧪 Testing (Future Enhancement)

```bash
# Run tests
npm test

# Watch mode
npm run test:watch
```

### Recommended Tests

- **Unit**: API helpers, utility functions
- **Component**: PhotoCard, SearchBar rendering
- **Integration**: Infinite scroll, favorite toggling
- **E2E**: Full user flows (Playwright/Cypress)

## 🎨 Customization

### Change API Source

Edit [`lib/api.ts`](lib/api.ts):

```typescript
const API_URL = "https://your-api.com/photos";
```

### Adjust Cache TTL

Edit server components:

```typescript
export const revalidate = 30; // 30 seconds
```

### Modify Grid Layout

Edit [`components/PhotoGrid.tsx`](components/PhotoGrid.tsx):

```tsx
<div className="grid grid-cols-2 md:grid-cols-6 gap-2">
```

## 🔍 Key Implementation Details

### 1. Preventing Duplicate Fetches

```typescript
const isLoadingRef = useRef(false);

if (pagesCache[page] || isLoadingRef.current) return;
isLoadingRef.current = true;
// ... fetch logic
isLoadingRef.current = false;
```

### 2. Optimistic Favorites

```typescript
toggleFavorite: (id) => {
  const newFavorites = { ...state.favorites, [id]: !state.favorites[id] };
  saveToLocalStorage(FAVORITES_KEY, newFavorites); // Instant persistence
  return { favorites: newFavorites };
}
```

### 3. Search with Debounce

```typescript
const debouncedSearch = debounce((value: string) => {
  setSearchQuery(value);
  clearCache(); // Force fresh results
}, 300);
```

## 📊 Performance Metrics

Expected Core Web Vitals:
- **LCP**: < 2.5s (with ISR caching)
- **FID**: < 100ms (minimal JS on initial load)
- **CLS**: < 0.1 (image dimensions specified)

## 🚧 Future Enhancements

- [ ] Virtual scrolling for large datasets (react-window)
- [ ] Image lightbox modal
- [ ] Filter by album
- [ ] Share photos (Web Share API)
- [ ] Dark mode
- [ ] Unit tests (Jest + React Testing Library)
- [ ] E2E tests (Playwright)
- [ ] Analytics integration
- [ ] Progressive Web App (PWA)

## 📝 Interview Talking Points

### Caching Strategy

> "I implemented a two-tier caching strategy: server-side ISR with Next.js fetch cache (60s TTL) for initial loads, and client-side in-memory cache via Zustand to prevent duplicate API calls during infinite scroll. This balances freshness with performance and reduces server load."

### Performance

> "I optimized images using next/image with priority hints for above-the-fold content, lazy loading for the rest, and responsive sizes. The IntersectionObserver triggers loading 200px before the viewport edge to ensure smooth scrolling."

### State Management

> "I chose Zustand over Redux for its simplicity and smaller bundle size. It handles UI state (search, pagination, favorites) while keeping the store flat and avoiding unnecessary re-renders through granular selectors."

### Accessibility

> "All interactive elements have ARIA labels, keyboard navigation works throughout, and I respect `prefers-reduced-motion`. The search input has proper labeling and the favorite button announces state changes."

## 📄 License

MIT

## 🤝 Contributing

This is a practice project, but feel free to fork and experiment!

---

**Built with ❤️ for learning and demonstration purposes**
