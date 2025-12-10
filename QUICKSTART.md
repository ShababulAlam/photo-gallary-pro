# Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm package manager

## Installation

```bash
# Install dependencies
npm install

# Or with yarn
yarn install

# Or with pnpm
pnpm install
```

## Development

```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

## Project Overview

### Main Features to Test

1. **Gallery Page** (`/`)
   - Scroll down to trigger infinite loading
   - Click the heart icon to favorite photos (persists in localStorage)
   - Use the search bar to filter photos by title

2. **Photo Detail** (`/photo/[id]`)
   - Click any photo to view full-size
   - Navigate between photos using Previous/Next buttons
   - View metadata (album ID, photo ID, title)

### Key Files

- **[`app/page.tsx`](app/page.tsx)** - Main gallery page
- **[`components/PhotoGrid.tsx`](components/PhotoGrid.tsx)** - Infinite scroll logic
- **[`store/useGalleryStore.ts`](store/useGalleryStore.ts)** - State management
- **[`lib/api.ts`](lib/api.ts)** - API helpers with caching

## Build for Production

```bash
# Build optimized production bundle
npm run build

# Start production server
npm start
```

## Testing Checklist

- [ ] Initial page loads with 20 photos
- [ ] Scrolling to bottom loads more photos
- [ ] Search filters photos by title (with 300ms debounce)
- [ ] Clicking heart icon toggles favorite (check localStorage)
- [ ] Favorites persist after page refresh
- [ ] Clicking photo navigates to detail page
- [ ] Detail page shows full image and metadata
- [ ] Previous/Next buttons work on detail page
- [ ] Error states display when network fails
- [ ] Loading skeletons appear during initial load
- [ ] Responsive design works on mobile/tablet/desktop

## Common Issues

### Port Already in Use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use a different port
npm run dev -- -p 3001
```

### TypeScript Errors

```bash
# Clear Next.js cache
rm -rf .next

# Rebuild
npm run build
```

### Image Loading Issues

Make sure the image domains are configured in [`next.config.js`](next.config.js):

```javascript
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'via.placeholder.com' },
  ],
}
```

## Environment Variables (Optional)

Create a `.env.local` file:

```env
# Custom API URL (optional)
NEXT_PUBLIC_API_URL=https://jsonplaceholder.typicode.com/photos

# Analytics (optional)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Other Platforms

Works on any platform that supports Next.js:
- Netlify
- AWS Amplify
- Google Cloud Run
- Docker

## Performance Tips

1. **Chrome DevTools**
   - Open Lighthouse tab
   - Run audit to check Core Web Vitals

2. **Network Tab**
   - Monitor API calls
   - Verify caching is working (304 responses)

3. **React DevTools**
   - Check component re-renders
   - Inspect Zustand state

## Next Steps

- Read [`README.md`](README.md) for architecture overview
- Check [`CACHING_STRATEGY.md`](CACHING_STRATEGY.md) for detailed caching docs
- Explore the codebase to understand implementation patterns

Happy coding! 🚀
