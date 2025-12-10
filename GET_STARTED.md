# Getting Started with Photo Gallery Pro

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** 9.x or higher (comes with Node.js)
- A modern code editor (VS Code recommended)
- Git (optional, for version control)

Verify your installation:

```bash
node --version   # Should show v18.x.x or higher
npm --version    # Should show 9.x.x or higher
```

---

## 🚀 Installation Steps

### 1. Verify Project Structure

Run the verification script to ensure all files are in place:

```bash
node verify-setup.js
```

You should see all green checkmarks ✅

### 2. Install Dependencies

Install all required npm packages:

```bash
npm install
```

This will install:
- **Production dependencies**: Next.js, React, Zustand
- **Dev dependencies**: TypeScript, Tailwind CSS, ESLint

**Expected output:**
```
added 350+ packages in 30s
```

**Note:** On Windows, you might see some optional dependency warnings - these are safe to ignore.

### 3. Verify Installation

Run the verification script again:

```bash
node verify-setup.js
```

Now you should see:
```
✅ VERIFICATION PASSED
You're ready to go! Run "npm run dev" to start the dev server
```

---

## 🏃 Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 14.2.0
- Local:        http://localhost:3000
- Ready in 2.3s
```

Open your browser to [http://localhost:3000](http://localhost:3000)

**What you should see:**
- Header: "📸 Photo Gallery Pro"
- Search bar
- Grid of 20 photo thumbnails
- Scroll down to trigger infinite loading

### Production Build

Build for production:

```bash
npm run build
```

**Expected output:**
```
Route (app)                              Size     First Load JS
┌ ○ /                                    1.2 kB          150 kB
├ ○ /photo/[id]                          890 B           148 kB
└ ○ /photo/1 ... /photo/100              (100 pages)

○  (Static)  prerendered as static HTML
```

Start the production server:

```bash
npm start
```

---

## 🧪 Testing the Features

### 1. Initial Load
- ✅ Page loads with 20 photos in a grid
- ✅ Images load progressively (first 10 load immediately)
- ✅ No layout shift (images have defined aspect ratios)

### 2. Infinite Scroll
- ✅ Scroll to the bottom of the page
- ✅ Spinner appears
- ✅ 20 more photos load automatically
- ✅ Continue scrolling to load more pages

### 3. Search
- ✅ Type in the search bar (e.g., "accusamus")
- ✅ Wait 300ms (debounce delay)
- ✅ Photos filter by title
- ✅ Message shows: "Searching locally — results limited to loaded items"

### 4. Favorites (Optimistic UI)
- ✅ Click the heart icon (🤍) on any photo
- ✅ Icon changes instantly to ❤️
- ✅ Refresh the page (Ctrl+R / Cmd+R)
- ✅ Favorites persist (loaded from localStorage)

### 5. Photo Detail Page
- ✅ Click any photo
- ✅ Navigate to detail page (`/photo/[id]`)
- ✅ Full-size image loads
- ✅ Metadata displays (ID, Album ID, Title)
- ✅ Click "Previous" or "Next" to navigate between photos
- ✅ Click "← Back to gallery" to return

### 6. Responsive Design
- ✅ Resize browser window
- ✅ Grid adjusts: 2 columns (mobile) → 5 columns (desktop)
- ✅ Touch gestures work on mobile/tablet

### 7. Error Handling
- ✅ Turn off network (DevTools → Network → Offline)
- ✅ Scroll to trigger new page load
- ✅ Error message appears with "Try Again" button
- ✅ Turn network back on and click "Try Again"
- ✅ Photos load successfully

---

## 🔧 Common Issues & Solutions

### Issue: Port 3000 Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
# Kill process on port 3000
npx kill-port 3000

# Or run on a different port
npm run dev -- -p 3001
```

---

### Issue: Module Not Found Error

**Error:**
```
Module not found: Can't resolve 'zustand'
```

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

### Issue: TypeScript Errors

**Error:**
```
Type error: Cannot find module './types/photo'
```

**Solution:**
```bash
# Clear Next.js cache
rm -rf .next

# Restart dev server
npm run dev
```

---

### Issue: Images Not Loading

**Error:**
```
Invalid src prop (https://via.placeholder.com/...) on `next/image`
```

**Solution:**

Check [`next.config.js`](next.config.js) has correct image domains:

```javascript
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'via.placeholder.com' },
  ],
}
```

Then restart the dev server.

---

### Issue: Favorites Not Persisting

**Cause:** localStorage might be disabled or browser in private mode

**Solution:**
- Check browser settings (ensure localStorage is enabled)
- Disable private/incognito mode
- Check browser console for errors

---

## 📊 Performance Monitoring

### Chrome DevTools

1. Open DevTools (F12 or Ctrl+Shift+I)
2. Navigate to **Lighthouse** tab
3. Click **"Generate report"**
4. Check metrics:
   - **LCP** (Largest Contentful Paint): Should be < 2.5s
   - **FID** (First Input Delay): Should be < 100ms
   - **CLS** (Cumulative Layout Shift): Should be < 0.1

### Network Monitoring

1. Open DevTools → **Network** tab
2. Reload page (Ctrl+R)
3. Check:
   - Initial page load: ~150KB (gzipped)
   - Subsequent loads: Mostly from cache (304 responses)
   - API calls: 20 photos per request

### React DevTools

Install React DevTools extension, then:

1. Open DevTools → **Components** tab
2. Select `PhotoGrid` component
3. Check **hooks**:
   - `page`: Current page number
   - `pagesCache`: Cached pages
   - `favorites`: Favorited photos

---

## 🎯 Next Steps

### 1. Explore the Codebase

Read the documentation:
- [README.md](README.md) - Architecture overview
- [CACHING_STRATEGY.md](CACHING_STRATEGY.md) - Caching deep dive
- [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md) - Technical explanations
- [ARCHITECTURE.md](ARCHITECTURE.md) - Visual diagrams

### 2. Modify the Project

Try these exercises:

**Easy:**
- Change the grid layout (3 columns instead of 5)
- Modify the color scheme
- Add a "Clear Favorites" button

**Medium:**
- Add filter by album
- Implement a lightbox modal
- Add "Load More" button (alternative to infinite scroll)

**Hard:**
- Implement virtual scrolling (react-window)
- Add unit tests (Jest + RTL)
- Implement server-side search API

### 3. Deploy to Production

**Vercel (Recommended):**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Other platforms:**
- Netlify: `netlify deploy`
- AWS Amplify: `amplify publish`
- Docker: Build and deploy container

---

## 📚 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)

---

## 💬 Getting Help

If you encounter issues:

1. Check the documentation files in this project
2. Review the code comments
3. Search the issue on Stack Overflow
4. Check Next.js GitHub issues

---

## ✅ Checklist

Before showing this project in an interview or adding to your portfolio:

- [ ] Run `npm run build` successfully
- [ ] Test all features manually
- [ ] Run `npm run lint` (no errors)
- [ ] Review code for TODOs or debugging code
- [ ] Test on different browsers (Chrome, Firefox, Safari)
- [ ] Test on mobile device
- [ ] Read all documentation files
- [ ] Practice explaining the caching strategy
- [ ] Prepare to answer questions from [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md)

---

**You're all set! Happy coding! 🚀**

If you have any questions, refer to the documentation files or review the code comments.
