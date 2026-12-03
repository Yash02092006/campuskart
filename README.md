# CampusKart v2.0 — LPU Student Marketplace

**An LPU-exclusive student-to-student marketplace prototype built for the AWS Hackathon.**

CampusKart is a frontend-only web application exclusively for students of **Lovely Professional University (LPU), Phagwara, Punjab**. Students can buy, sell, rent and exchange pre-owned items — textbooks, electronics, furniture, sports gear and hostel essentials — with campus pickup as the fulfilment method.

---

## What's New in v2.0

| Area | Change |
|---|---|
| Branding | LPU-exclusive — all sample seller colleges updated to LPU |
| Sample data | All 14 products now have correct, relevant images |
| Pickup locations | Products carry a campus pickup location; filter added in Explore |
| Seller profiles | Demo Verified Student badge; listing count; LPU affiliation shown |
| Report listing | New modal — select reason, optional detail, saved to localStorage |
| Sell form | College field is fixed to LPU; pickup location is now required |
| Profile | College field fixed to LPU; email auto-fills as `name@lpu.in` |
| localStorage | Safe migration — old listings from other colleges silently updated |
| Bug fixes | XSS-safe DOM building; image validation (type + 5 MB); duplicate click handlers removed; back button fixed; Lucide CDN crash guard; toast slide-out animation |
| Accessibility | `aria-label`, `role`, `aria-live` added throughout |

---

## Running the Project

Open `index.html` directly in any modern browser. No build step, no install, no network required after initial load.

```
CampusKart/
├── index.html   — all page markup
├── style.css    — full design system
├── script.js    — application logic + sample data
└── README.md
```

---

## Feature List

### Navigation (5 pages, SPA)
- Home, Explore, Sell, Wishlist, Profile — no full page reloads
- Sticky navbar with search
- Mobile hamburger with slide-down menu

### Home Page
- Hero with animated floating product cards
- LPU campus banner
- 8-category grid (click to filter)
- Featured listings and recently added
- Promo banner → Sell page
- Footer with category links

### Explore / Marketplace
- Realtime search (title, category, description, seller)
- Sidebar filters: category, condition, pickup location, price range
- Sort: Newest, Price ↑, Price ↓, Best Condition
- Active filter chips with individual removal
- Empty state with clear-filters button
- Mobile: overlay filter drawer

### Product Detail
- Full-size product image with category fallback on error
- Price, discount badge, condition, pickup location
- Seller card: name, LPU affiliation, Demo Verified badge, listing count
- Contact Seller modal (WhatsApp / Phone / Email — all demo, no real data)
- Add to / Remove from Wishlist
- Report Listing button → modal with reason select + optional details

### Sell an Item
- Full listing form with validation
- College field locked to LPU
- Pickup location required
- Image upload: validates file type and 5 MB size limit; shows preview
- AI Assistant (rule-based simulation — clearly labelled, no real API)
  - Suggests resale price based on condition multipliers
  - Auto-generates a description
  - "Use this suggestion" pre-fills the main form
- On submit: product appears in Explore immediately; persisted to localStorage

### Wishlist
- Toggle from any card or detail page
- Badge count in nav bar
- Persisted to localStorage; survives page refresh

### Profile
- Editable name; college locked to LPU
- Email auto-derived: `firstname@lpu.in`
- Stat cards: listings created, items saved
- My Listings grid showing user-created products

### Report Listing (New)
- Opens from product detail page (flag icon)
- Reasons: Misleading description, Suspicious listing, Incorrect price, Inappropriate content, Other
- Optional free-text field (300 chars)
- Saved to `campuskart_reports` in localStorage
- Clearly marked as demo — no real moderation

---

## localStorage Keys

| Key | Contents |
|---|---|
| `campuskart_listings` | User-created product listings |
| `campuskart_wishlist` | Array of wishlisted product IDs |
| `campuskart_profile`  | `{ name, college }` |
| `campuskart_reports`  | Array of submitted reports |

**Migration:** On load, any saved listing whose college references a non-LPU institution is silently updated to LPU and re-saved. Listings and wishlists are never deleted during migration.

**Reset everything:**
```js
// Paste in browser console
localStorage.clear(); location.reload();
```

---

## Sample Products (14 listings)

| # | Product | Price | Pickup |
|---|---|---|---|
| 1 | Engineering Mathematics (R.D. Sharma) | ₹250 | Library Block |
| 2 | Casio FX-991EX Scientific Calculator | ₹650 | Academic Block |
| 3 | HP Monitor Stand & Laptop Riser | ₹350 | Hostel |
| 4 | Redragon K552 Mechanical Keyboard | ₹900 | Hostel |
| 5 | Wooden Study Table with Drawer | ₹1,200 | Hostel |
| 6 | Wildcraft Backpack 35L | ₹400 | University Main Gate |
| 7 | HC Verma Concepts of Physics (Vol 1 & 2) | ₹300 | Library Block |
| 8 | boAt Rockerz 450 Bluetooth Headphones | ₹750 | Food Court |
| 9 | Hero Sprint 26T Mountain Bicycle | ₹2,500 | Sports Complex |
| 10 | Plastic Drawer Storage Organiser | ₹200 | Hostel |
| 11 | Staedtler Compass Drawing Instruments | ₹150 | Academic Block |
| 12 | Philips Student Desk Lamp | ₹300 | Hostel |
| 13 | Introduction to Algorithms (CLRS) | ₹550 | Library Block |
| 14 | Cricket Kit (Bat, Pads, Gloves) | ₹1,800 | Sports Complex |

---

## Manual Testing Checklist

### Navigation
- [ ] All 5 nav links load correct pages
- [ ] Logo navigates to Home
- [ ] Mobile hamburger opens/closes
- [ ] Product detail back button returns to previous page

### Search & Filters
- [ ] Search "calculator" returns Casio listing
- [ ] Category filter "Books" shows only books
- [ ] Condition filter "Like New" narrows results
- [ ] Pickup filter "Hostel" filters correctly
- [ ] Price range ₹200–₹700 works
- [ ] Sort by "Price: Low to High" orders correctly
- [ ] Active filter chips appear; individual chips remove their filter
- [ ] Clear All resets everything

### Product Detail
- [ ] Click any product card → detail page loads
- [ ] Image shows (not broken); fallback works if URL fails
- [ ] Pickup location displayed
- [ ] Seller name, LPU, Demo Verified badge, listing count shown
- [ ] Contact Seller button opens modal
- [ ] All three contact options show toast and close modal
- [ ] Wishlist (heart) button toggles correctly
- [ ] Report flag icon opens report modal
- [ ] Report requires reason selection
- [ ] Submit report shows toast and closes modal

### Sell Page
- [ ] College field is fixed/non-editable
- [ ] Pickup location is required
- [ ] Upload non-image file → error toast
- [ ] Upload file > 5 MB → error toast
- [ ] Upload valid image → preview shows
- [ ] Remove image clears preview
- [ ] Submit with missing fields → error toast
- [ ] Submit valid form → redirects to Explore; product visible
- [ ] AI Assistant: fill all 3 fields → generates price + description
- [ ] "Use this suggestion" pre-fills main form

### Wishlist
- [ ] Add product from card and from detail page
- [ ] Badge count increments
- [ ] Wishlist page shows saved items
- [ ] Remove from wishlist page works
- [ ] Refresh browser → wishlist persists

### Profile
- [ ] College field shows LPU (non-editable)
- [ ] Email shows `name@lpu.in`
- [ ] Edit name → Save → name updates everywhere
- [ ] Listed count matches user-created listings
- [ ] My Listings section shows user products

### Data Persistence
- [ ] Create a listing → refresh → listing still in Explore
- [ ] Add to wishlist → refresh → still wishlisted
- [ ] Edit profile → refresh → name persists

### Responsive
- [ ] Desktop (1280px+): two-column layouts, sidebar visible
- [ ] Tablet (768–1024px): sidebar hidden, filter button visible
- [ ] Mobile (< 768px): nav collapses, hamburger works, single-column cards
- [ ] No horizontal scroll at any size

### Console
- [ ] No JavaScript errors on any page
- [ ] No broken image icons (fallbacks load)

---

## Known Demo Limitations

| Limitation | Reason |
|---|---|
| Contact details are fake | Frontend only — no real user accounts |
| Reports go nowhere | No backend — stored in localStorage only |
| "Demo Verified Student" is simulated | No real identity verification |
| AI assistant is rule-based | No ML model or API connected |
| Images are Unsplash URLs | Require internet; base64 upload works offline |
| Single user profile | No authentication system |
| No real payments | Frontend prototype only |

---

## Deployment

**Netlify Drop** (fastest): drag the `CampusKart/` folder to [app.netlify.com/drop](https://app.netlify.com/drop)

**GitHub Pages:**
```bash
git init && git add . && git commit -m "CampusKart v2"
git branch -M main
git remote add origin <repo-url>
git push -u origin main
# Enable Pages: Settings → Pages → Source: main
```

---

## Tech Stack

- HTML5 (semantic, accessible)
- CSS3 (custom properties, Grid, Flexbox, animations)
- Vanilla JavaScript ES6+ (no frameworks)
- Lucide Icons via CDN (with graceful fallback if CDN fails)
- Google Fonts — Inter
- Unsplash for sample images
- localStorage for all persistence

---

© 2026 CampusKart · Built for LPU students · AWS Hackathon Demo
