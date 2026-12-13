# EKEN — Project Architecture & Feature Documentation

---

## SECTION 1 — Project Overview

### 1.1 What the Project Is
**EKEN (`eken-v3`)** is a client-side editorial furniture marketplace web application built in React and Tailwind CSS that showcases 40 handcrafted Indian timber, cane, stone, and magnesium-hybrid architectural furniture pieces across 5 partner craft ateliers.

### 1.2 Problem It Solves
Traditional online furniture catalogs separate buyers from regional craft workshops, offer inconsistent product photography, lack transparent artisan provenance, and create friction around bespoke inquiries. EKEN addresses this by:
- Presenting each piece with studio-grade 4:5 editorial photography and structured craftsmanship specifications (dimensions, timber/stone/textile materials, lead times, and design tags).
- Connecting shoppers directly with the creative atelier responsible for each piece via dedicated studio profiles, telephone links (`tel:`), and direct email links (`mailto:`).
- Enforcing user-isolated cart and wishlist persistence so authenticated patrons can curate multiple pieces without cross-account data leaks.

### 1.3 Intended Users
- **Homeowners & Interior Patrons:** Browse curated room spaces, filter by material/craft tags, save favourites to a personal wishlist, and assemble a shopping cart with per-category order limits.
- **Interior Designers & Architects:** Search pieces by material, atelier, or tag; inspect dimensions and lead times; and contact partner ateliers directly for custom sizing or upholstery swatches.

### 1.4 Primary Functionality & Application Workflow
1. **Discovery (`HomePage`, `ProductsPage`, `CategoryPage`):** Patrons browse 5 room categories (`living-room`, `dining`, `bedroom`, `workspace`, `decor`), search across titles/materials/tags/ateliers, filter by space/atelier/tag/availability, and sort immutably with URL state persistence.
2. **Product Inspection (`ProductDetailPage`):** Users inspect dual-angle 4:5 galleries, specifications, design tags, category order limits (`5`, `10`, or `15`), and direct atelier phone/email controls.
3. **Authentication Gate (`AuthContext`, `AuthPromptModal`, `AccountModal`):** Logged-out users can browse freely, while cart and wishlist mutations prompt login or registration via email + SHA-256 hashed passwords.
4. **Personal Shopping Cart & Wishlist (`CartPage`, `WishlistPage`):** Authenticated users manage user-scoped wishlists and carts with enlarged 44×44px quantity controls, centralized max-order validation, confirmation modals before deletion, integer minor-unit pricing totals (`₹`), and per-item creative studio contact blocks.
5. **Social Proof & Brand Footer (`CustomerReviewSection`, `Footer`):** An editorial left-to-right customer review carousel sits above the footer, linking reviews to actual catalog pieces and partner studios without portrait photographs.

---

## SECTION 2 — Technology Stack

| Layer | Technology / Tool | Version / Details | Purpose |
|---|---|---|---|
| **Frontend Framework** | React (`react`, `react-dom`) | `^18.3.1` | Component UI rendering, Context providers, hooks |
| **Routing** | React Router DOM (`react-router-dom`) | `^6.30.6` | Client-side routing (`BrowserRouter`), URL query state (`useSearchParams`) |
| **Build Tool** | Vite (`vite`, `@vitejs/plugin-react`) | `^5.4.10` / `^4.3.3` | Fast HMR dev server and optimized production bundling |
| **Styling** | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.19` / `^8.5.31` / `^10.6.1` | Utility-first styling, custom design tokens, `@keyframes marquee-ltr` |
| **Typography** | Google Fonts (`Playfair Display`, `Plus Jakarta Sans`) | Loaded in `index.html` | Editorial serif headings and clean sans-serif body text |
| **Icons** | Lucide React (`lucide-react`) | `^0.460.0` | Consistent vector UI iconography |
| **Authentication / Crypto** | Browser Web Crypto API (`window.crypto.subtle`) | Native SHA-256 | Client-side password hashing (zero plaintext password storage) |
| **Persistence / Storage** | Browser `localStorage` & `sessionStorage` | Host & User-ID scoped KV | Client-side account registry, session tokens, orders, user-isolated cart/wishlist |
| **Backend / APIs** | None (Static SPA / Client-side data modules) | N/A | Static catalog (`src/data/*.js`) and browser storage; external `mailto:` / `tel:` protocols |
| **Linting & Verification** | ESLint (`eslint` `^9.13.0`), Node (`verify-all.cjs`), Playwright MCP | ESLint flat config + Node script | Code linting, 58 static/domain checks, and live headless Chromium E2E testing |

---

## SECTION 3 — Project Architecture

### 3.1 Folder Structure
```text
d:\eken-v3\
├── index.html                          # Entry HTML document, Google Fonts, root mount
├── package.json                        # Scripts (dev, build, lint, test) and dependencies
├── tailwind.config.js                  # Design system tokens, font families, shadows, ratios
├── vite.config.js                      # Vite React plugin configuration
├── eslint.config.js                    # ESLint v9 flat config
├── PROJECT_ARCHITECTURE_AND_FEATURE_DOCUMENTATION.md
├── public/
│   └── assets/real/                    # Static media assets & gemini2/ 40-product catalog imagery
├── scripts/
│   └── verify-all.cjs                  # Automated domain, asset, and security verification suite
└── src/
    ├── main.jsx                        # React 18 StrictMode entry point
    ├── App.jsx                         # Router, Provider hierarchy, and route definitions
    ├── index.css                       # CSS custom properties, focus styles, reduced motion, marquee-ltr
    ├── components/
    │   ├── auth/
    │   │   ├── AccountModal.jsx        # Sign In, Sign Up, Forgot/Reset Password, Profile, Remove Account
    │   │   └── AuthPromptModal.jsx     # Intercept dialog for unauthenticated Cart/Wishlist actions
    │   ├── common/
    │   │   ├── ConfirmationModal.jsx   # Accessible alertdialog for destructive removals
    │   │   └── ToastContainer.jsx      # Portal toast renderer with icons & auto-dismiss
    │   ├── home/
    │   │   └── CustomerReviewSection.jsx # Seamless LTR editorial review carousel above Footer
    │   ├── layout/
    │   │   ├── Layout.jsx              # Shell wrapper (skip link, ScrollToTop, Navbar, main, reviews, Footer)
    │   │   ├── Navbar.jsx              # Sticky header, Spaces menu, search trigger, account/wishlist/cart badges
    │   │   ├── Footer.jsx              # 4-column brand, space, atelier, and quick links footer
    │   │   └── ScrollToTop.jsx         # Safe pathname scroll reset (avoids ScrollRestoration crash)
    │   └── ui/
    │       ├── ImageWithFallback.jsx   # Lazy-loading 4:5 image wrapper with SVG fallback
    │       ├── ProductCard.jsx         # Catalog card with hover/focus Quick Add & wishlist toggle
    │       └── SellerCard.jsx          # Atelier preview card with location, rating, phone/email links
    ├── context/
    │   ├── AuthContext.jsx             # Auth lifecycle, SHA-256 verification, modal coordinators, orders
    │   ├── CartContext.jsx             # User-isolated cart state, quantity limit checks, minor-unit totals
    │   ├── WishlistContext.jsx         # User-isolated wishlist state & deduplicated toggle
    │   └── NotificationContext.jsx     # Global toast notification queue (max 3 visible)
    ├── data/
    │   ├── categories.js               # 5 architectural space categories
    │   ├── orders.js                   # Seed order history records & email filter helper
    │   ├── products.js                 # 40 products with dimensions, materials, tags, furnitureType, gemini2 images
    │   ├── reviews.js                  # 9 editorial patron reviews mapped to catalog products & studios
    │   └── sellers.js                  # 5 partner ateliers with contact details & bios
    ├── hooks/
    │   ├── useAuth.js                  # AuthContext consumer hook
    │   ├── useCart.js                  # CartContext consumer hook
    │   ├── useLocalStorage.js          # Generic localStorage React state hook
    │   ├── useNotification.js          # NotificationContext consumer hook
    │   └── useWishlist.js              # WishlistContext consumer hook
    ├── pages/
    │   ├── HomePage.jsx                # Editorial hero, 5 spaces, featured pieces, EKEN spotlight, manifesto
    │   ├── ProductsPage.jsx            # Filterable, tagged, searchable, URL-persisted sorted catalog
    │   ├── CategoryPage.jsx            # Space landing page with URL-persisted sorting
    │   ├── ProductDetailPage.jsx       # Gallery, specs, tags, qty limits, studio email reveal/copy
    │   ├── CartPage.jsx                # Auth-aware cart, 44x44px controls, studio contacts, removal modal
    │   ├── WishlistPage.jsx            # Auth-aware saved items grid with move-to-cart limit guard
    │   ├── SellersPage.jsx             # Directory of all 5 master ateliers
    │   ├── SellerDetailPage.jsx        # Atelier profile banner, direct contact, and filtered catalog
    │   └── NotFoundPage.jsx            # 404 fallback route view
    └── utils/
        ├── authCrypto.js               # SHA-256 hashing, email/password validation, getInitials
        ├── formatPrice.js              # INR minor-unit formatting, SHIPPING=0, TAX_RATE=0 arithmetic
        ├── quantityLimits.js           # Centralized category/furnitureType purchase limit rules
        ├── sortProducts.js             # Immutable catalog sorting comparator helper
        └── userStorage.js              # getHost, getId, getValue, setValue, clearUserStorage helpers
```

### 3.2 Provider Nesting & Routing Architecture
In [`src/App.jsx`](file:///d:/eken-v3/src/App.jsx):
`BrowserRouter` → `NotificationProvider` → `AuthProvider` → `CartProvider` → `WishlistProvider` → `Layout` → `Routes`:
- `/` → `HomePage`
- `/products` → `ProductsPage` (supports `?search=`, `?category=`, `?seller=`, `?tag=`, `?inStock=`, `?sort=`)
- `/category/:slug` → `CategoryPage` (supports `?sort=`)
- `/product/:id` → `ProductDetailPage`
- `/cart` → `CartPage`
- `/wishlist` → `WishlistPage`
- `/sellers` → `SellersPage`
- `/seller/:id` → `SellerDetailPage`
- `*` → `NotFoundPage`

Because `AuthProvider` wraps `CartProvider` and `WishlistProvider`, both shopping contexts reactively derive `activeUserId = getId(user)` immediately when authentication state changes.

---

## SECTION 4 — Complete Component Inventory

| Component / Module | File Location | Responsibility | Dependencies | Status |
|---|---|---|---|---|
| `App` | `src/App.jsx` | Root router, provider tree, route mapping | `react-router-dom`, Contexts, Pages | Fully Implemented |
| `Layout` | `src/components/layout/Layout.jsx` | Persistent header, main outlet, reviews, footer, modals/toasts | `Navbar`, `Footer`, `ScrollToTop`, `CustomerReviewSection`, `ToastContainer`, `AuthPromptModal` | Fully Implemented |
| `Navbar` | `src/components/layout/Navbar.jsx` | Desktop/mobile nav, search bar, account avatar, badge counts | `useCart`, `useWishlist`, `useAuth`, `AccountModal`, `categories` | Fully Implemented |
| `Footer` | `src/components/layout/Footer.jsx` | 4-col editorial footer and quick links | `categories`, `sellers`, `react-router-dom` | Fully Implemented |
| `ScrollToTop` | `src/components/layout/ScrollToTop.jsx` | Resets scroll position on pathname change | `useLocation` | Fully Implemented |
| `CustomerReviewSection` | `src/components/home/CustomerReviewSection.jsx` | Continuous LTR marquee + manual prev/next & play/pause controls | `customerReviews`, `getInitials`, `ImageWithFallback` | Fully Implemented |
| `AccountModal` | `src/components/auth/AccountModal.jsx` | Sign In, Sign Up, Forgot/Reset Password, Profile Orders, Sign Out, Delete Account | `useAuth`, `useNotification`, `ConfirmationModal`, `getInitials`, `formatPrice` | Fully Implemented |
| `AuthPromptModal` | `src/components/auth/AuthPromptModal.jsx` | Intercepts logged-out cart/wishlist clicks with Login / Create Account CTAs | `useAuth`, `createPortal` | Fully Implemented |
| `ConfirmationModal` | `src/components/common/ConfirmationModal.jsx` | Accessible alertdialog for item removal, clear cart, account removal | `createPortal`, `lucide-react` | Fully Implemented |
| `ToastContainer` | `src/components/common/ToastContainer.jsx` | Renders up to 3 transient toast notifications | `useNotification`, `createPortal` | Fully Implemented |
| `ProductCard` | `src/components/ui/ProductCard.jsx` | 4:5 card, wishlist toggle, Quick Add with auth & limit guard | `useWishlist`, `useCart`, `useAuth`, `useNotification`, `sellers` | Fully Implemented |
| `SellerCard` | `src/components/ui/SellerCard.jsx` | Atelier summary card with phone/email icons & profile link | `ImageWithFallback`, `react-router-dom` | Fully Implemented |
| `ImageWithFallback` | `src/components/ui/ImageWithFallback.jsx` | Lazy image loader with shimmer skeleton & SVG fallback | React `useState`, `useEffect` | Fully Implemented |
| `HomePage` | `src/pages/HomePage.jsx` | Hero, 5 spaces grid, featured pieces, EKEN spotlight, craft manifesto | `categories`, `products`, `sellers`, `ProductCard` | Fully Implemented |
| `ProductsPage` | `src/pages/ProductsPage.jsx` | Catalog grid, URL-persisted sort/filters/tags, inline & URL search | `products`, `categories`, `sellers`, `sortProducts`, `useSearchParams` | Fully Implemented |
| `CategoryPage` | `src/pages/CategoryPage.jsx` | Category hero banner & URL-persisted sorted catalog grid | `categories`, `products`, `sortProducts`, `useSearchParams` | Fully Implemented |
| `ProductDetailPage` | `src/pages/ProductDetailPage.jsx` | Multi-image gallery, qty limit selector, specs, clickable tags, studio email reveal | `useCart`, `useWishlist`, `useAuth`, `useNotification`, `quantityLimits`, `sellers` | Fully Implemented |
| `CartPage` | `src/pages/CartPage.jsx` | Auth-guarded cart, 44x44px controls, max qty checks, studio cards, removal dialogs | `useCart`, `useAuth`, `useNotification`, `sellers`, `quantityLimits`, `ConfirmationModal` | Fully Implemented |
| `WishlistPage` | `src/pages/WishlistPage.jsx` | Auth-guarded wishlist grid, remove, move-to-cart with limit validation | `useWishlist`, `useCart`, `useAuth`, `useNotification` | Fully Implemented |
| `SellersPage` | `src/pages/SellersPage.jsx` | Directory grid of 5 master ateliers | `sellers`, `SellerCard` | Fully Implemented |
| `SellerDetailPage` | `src/pages/SellerDetailPage.jsx` | Atelier cover, specialty callout, direct phone/email, workshop catalog | `sellers`, `products`, `ProductCard` | Fully Implemented |
| `NotFoundPage` | `src/pages/NotFoundPage.jsx` | Error 404 fallback page | `react-router-dom` | Fully Implemented |
| `AuthContext` | `src/context/AuthContext.jsx` | Account registry, SHA-256 auth, session storage, `requireAuth`, `deleteAccount` | `authCrypto`, `orders`, `userStorage` | Fully Implemented (Client-side) |
| `CartContext` | `src/context/CartContext.jsx` | User-scoped cart persistence, limit validation, minor-unit subtotal/total | `useAuth`, `products`, `userStorage`, `quantityLimits`, `formatPrice` | Fully Implemented |
| `WishlistContext` | `src/context/WishlistContext.jsx` | User-scoped wishlist persistence & deduplication | `useAuth`, `products`, `userStorage` | Fully Implemented |
| `NotificationContext` | `src/context/NotificationContext.jsx` | Global toast queue state (`showNotification`, `dismissNotification`) | React hooks | Fully Implemented |
| `userStorage.js` | `src/utils/userStorage.js` | `getHost`, `getId`, `getValue`, `setValue`, `removeValue`, `clearUserStorage` | Browser `localStorage` | Fully Implemented |
| `quantityLimits.js` | `src/utils/quantityLimits.js` | Centralized max order rules (5 / 10 / 15) & validators | None | Fully Implemented |
| `authCrypto.js` | `src/utils/authCrypto.js` | `hashPassword` (SHA-256), `validateEmail`, `validatePassword`, `getInitials` | Web Crypto API | Fully Implemented |
| `formatPrice.js` | `src/utils/formatPrice.js` | `formatPrice`, `calculateSubtotal`, `calculateTotal` (`SHIPPING=0`, `TAX_RATE=0`) | `Intl.NumberFormat` | Fully Implemented |
| `sortProducts.js` | `src/utils/sortProducts.js` | `sortProducts` (`featured`, `popularity`, `price-asc`, `price-desc`, `name`) | None | Fully Implemented |

---

## SECTION 5 — Features and Functionality

1. **Email & Password Authentication + Profile Orders**
   - **Purpose:** Gate personalized cart/wishlist state and show customer order history.
   - **Workflow:** Click Account icon (or triggered by `requireAuth`) → Sign In or Sign Up → credentials verified via SHA-256 hash comparison → profile displays initials, recent orders filtered by email (`getOrdersByCustomerEmail`), Sign Out, and Remove Account Permanently.
   - **Status:** Fully implemented (client-side localStorage simulation; no backend server).

2. **User-Isolated Cart & Wishlist Persistence**
   - **Purpose:** Ensure logged-out users see empty cart/wishlist views and each signed-in account stores an independent list.
   - **Workflow:** `AuthContext` updates `user` → `CartContext` and `WishlistContext` read `activeUserId = getId(user)` → load `getValue(activeUserId, 'cart'|'wishlist', [])` → on `signOut()`, UI immediately clears to `[]` while persisted per-user records remain intact for the next login. Permanent account removal deletes user storage via `clearUserStorage(userId)`.
   - **Status:** Fully implemented and verified E2E.

3. **URL-Persisted Catalog Filtering, Tagging & Sorting**
   - **Purpose:** Support multi-faceted furniture discovery (room space, atelier, craft/material tag, stock status, keyword search, and sort criterion) that survives product detail navigation and browser Back.
   - **Workflow:** User selects category, tag, stock filter, or sort on `ProductsPage` / `CategoryPage` → `useSearchParams()` updates query string (`?category=...&tag=...&sort=...`) → clicking into `/product/:id` and returning restores exact URL parameters and sorted results.
   - **Status:** Fully implemented and verified E2E.

4. **Category-Based Purchase Quantity Restrictions**
   - **Purpose:** Enforce workshop batch capacity constraints per order.
   - **Workflow:** `getQuantityRule(product)` assigns max `5` for large furniture (beds, sofas, tables, sets, credenzas, desks, benches), `10` for lounge/accent armchairs, and `15` for dining chairs & accent stools. Enforced inside `CartContext` (`addItem`, `updateQuantity`), `ProductDetailPage`, `ProductCard`, `WishlistPage`, and `CartPage` (`44×44px` controls).
   - **Status:** Fully implemented and verified E2E.

5. **Creative Studio Attribution & Direct Contact (Cart + Product Detail + Atelier Pages)**
   - **Purpose:** Connect patrons directly with the workshop behind each creation.
   - **Workflow:** `CartPage` displays studio name, location, phone, email, and `/seller/:id` link per cart item plus an **Atelier Concierge** summary. `ProductDetailPage` renders `mailto:${seller.email}` showing the exact studio email ID and reveals/copies it on click.
   - **Status:** Fully implemented and verified E2E.

6. **Confirmation Dialogs & Global Toast Notifications**
   - **Purpose:** Prevent accidental item deletion and give immediate feedback on cart, wishlist, and limit events.
   - **Workflow:** Clicking Trash or `-` at quantity 1 opens `ConfirmationModal`; Confirm removes only the targeted product and dispatches a toast via `ToastContainer`.
   - **Status:** Fully implemented.

7. **Customer Review Editorial Carousel**
   - **Purpose:** Highlight lived-in experiences above the footer with smooth left-to-right motion.
   - **Workflow:** Displays 9 editorial reviews duplicated visually for an infinite `.animate-marquee-ltr` track, with Play/Pause and seamless wrap-around Previous/Next controls and customer initials avatars.
   - **Status:** Fully implemented and visually verified (no translucent white line artifact).

8. **Checkout / Payment Processing**
   - **Purpose:** Explicitly excluded in this frontend showcase version (`D-03`: no Checkout button; `D-02`: `SHIPPING_MINOR_UNITS = 0`, `TAX_RATE = 0`, mandatory notice *"Shipping and tax are not included in this version."*).
   - **Status:** Intentionally excluded per locked product specification.

---

## SECTION 6 — Methods and Technical Implementations

- **Authentication & Cryptography (`src/utils/authCrypto.js`, `src/context/AuthContext.jsx`):**
  - `hashPassword(password)` encodes plaintext using `TextEncoder` and `crypto.subtle.digest('SHA-256', data)` into lowercase hex.
  - `signIn(email, password, rememberMe)` looks up normalized email in `eken_accounts_registry`, compares `passwordHash`, and writes `{ userId, email, signedInAt }` to `localStorage` (`rememberMe = true`) or `sessionStorage` (`rememberMe = false`).
  - `requireAuth(actionCallback)` guards cart/wishlist mutations, opening `AuthPromptModal` if `user` is null.
- **Host & User-Scoped Key-Value Persistence (`src/utils/userStorage.js`):**
  - `getHost()` resolves `window.location.host.toLowerCase()` (or `'localhost'`).
  - `getId(user)` extracts trimmed `user.id` or `null`.
  - `buildUserKey(userId, key)` returns `eken_kv_v1::${host}::${userId}::${key}`.
  - `getValue(userId, key, fallback)` / `setValue(userId, key, value)` read/write JSON strictly scoped by `userId`. Legacy shared keys (`eken_v3_cart`, `eken_v3_wishlist`) are purged via `clearLegacySharedStorage()`.
- **Cart & Wishlist State Synchronization (`src/context/CartContext.jsx`, `src/context/WishlistContext.jsx`):**
  - Uses composite `{ userId, items }` state keyed to `activeUserId = getId(user)`. Read accessor returns `[]` synchronously whenever `!activeUserId || state.userId !== activeUserId`, preventing single-frame data flashes across logout or account switch.
- **Quantity Validation (`src/utils/quantityLimits.js`):**
  - `getQuantityRule(product)` maps `product.furnitureType` against `DINING_CHAIR_OR_STOOL_TYPES` (15), `LOUNGE_OR_ACCENT_CHAIR_TYPES` (10), and `LARGE_FURNITURE` (5).
  - `validateCartQuantityAddition(product, currentQtyInCart, addQty)` and `validateCartQuantityUpdate(product, targetQty)` prevent negative or over-limit values and return structured `{ allowed, capped, finalQty, maxQty, reason, message }` objects.
- **Sorting & Filtering (`src/utils/sortProducts.js`, `src/pages/ProductsPage.jsx`):**
  - `sortProducts(items, sortBy)` copies `[...items]` immutably and sorts via `popularity`, `price-asc`, `price-desc`, `name` (`localeCompare`), or `featured`.
  - Filter predicates compose `search` (across `title`, `description`, `id`, `furnitureType`, `roomType`, `materials`, `tags`, `seller.name`, `seller.location`), `categoryId`, `sellerId`, `tags`, and `inStock`, all synchronized with `useSearchParams()`.
- **Minor-Unit Currency Arithmetic (`src/utils/formatPrice.js`):**
  - Stores prices in integer paise (`₹62,000` = `6200000`) to avoid IEEE-754 floating-point drift; `formatPrice(minorUnits)` formats via `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`.

---

## SECTION 7 — Database & Client Storage Documentation

EKEN is a frontend-only application with static TypeScript-like JavaScript domain collections in `src/data/` paired with normalized `localStorage` / `sessionStorage` stores.

### 7.1 Domain Collections & Client Storage Schemas
1. **`products` (`src/data/products.js` — 40 records):**
   - PK: `id` (`'prod-01'` .. `'prod-40'`)
   - FKs: `categoryId` → `categories.id`, `sellerId` → `sellers.id`
   - Fields: `title`, `slug`, `furnitureType`, `description`, `price` (integer minor units), `originalPrice`, `currency`, `images[]`, `dimensions { width, height, depth, unit }`, `materials[]`, `tags[]`, `leadTime`, `inStock`, `featured`, `popularity` (0–100), `roomType`.
2. **`categories` (`src/data/categories.js` — 5 records):**
   - PK: `id` (`'living-room'`, `'dining'`, `'bedroom'`, `'workspace'`, `'decor'`)
   - Fields: `slug`, `name`, `description`, `image`, `productCount`.
3. **`sellers` (`src/data/sellers.js` — 5 records):**
   - PK: `id` (`'atelier-taru'`, `'veedhi-woodcraft'`, `'shilp-bengal'`, `'deccan-joinery'`, `'sahyadri-design'`)
   - Fields: `name`, `location`, `state`, `bio`, `specialty`, `establishedYear`, `rating`, `reviewCount`, `avatar`, `coverImage`, `phone`, `email`, `featuredPiece`.
4. **`customerReviews` (`src/data/reviews.js` — 9 records):**
   - PK: `id` (`'rev-01'` .. `'rev-09'`)
   - FK: `productId` → `products.id`
   - Fields: `customerName`, `location`, `rating`, `reviewText`, `productName`, `productImage`, `categoryName`, `studioName`, `purchaseDate`, `createdAt`.
5. **`initialOrders` (`src/data/orders.js`):**
   - PK: `id` (`'EKEN-8924'`, `'EKEN-8419'`), associated by `customerEmail`.
   - Fields: `status`, `items[{ productName, quantity, thumbnail }]`, `deliveryCity`, `totalMinorUnits`, `createdAt`.
6. **`eken_accounts_registry` (`localStorage`):**
   - PK: `id` (e.g., `'user-aditya-sharma'`, `'user-patron-default'`, `'user-<timestamp>-<uuid>'`), Unique `email`.
   - Fields: `fullName`, `email`, `phone`, `passwordHash` (SHA-256), `role`, `verified`, `createdAt`.
7. **User-Scoped Cart & Wishlist (`localStorage` via `userStorage.js`):**
   - Key: `eken_kv_v1::<host>::<user.id>::cart` → `Array<{ product, quantity }>`
   - Key: `eken_kv_v1::<host>::<user.id>::wishlist` → `Array<{ product, addedAt }>`

### 7.2 Entity-Relationship Diagram

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : classifies
    SELLER ||--o{ PRODUCT : crafts
    PRODUCT ||--o{ REVIEW : receives
    USER ||--o{ CART_ITEM : owns
    USER ||--o{ WISHLIST_ITEM : saves
    PRODUCT ||--o{ CART_ITEM : "referenced in"
    PRODUCT ||--o{ WISHLIST_ITEM : "referenced in"
    USER ||--o{ ORDER : places

    CATEGORY {
        string id PK
        string slug
        string name
        int productCount
    }
    SELLER {
        string id PK
        string name
        string location
        string state
        string email
        string phone
    }
    PRODUCT {
        string id PK
        string categoryId FK
        string sellerId FK
        string title
        string furnitureType
        int price
        string[] tags
    }
    USER {
        string id PK
        string email
        string fullName
        string passwordHash
    }
    CART_ITEM {
        string userId FK
        string productId FK
        int quantity
    }
    WISHLIST_ITEM {
        string userId FK
        string productId FK
        string addedAt
    }
```

---

## SECTION 8 — Incomplete Features, Technical Debt & Audit Findings

| Finding | Category | Details & Impact | Priority |
|---|---|---|---|
| **No Real Backend / Server API** | Security / Persistence | Authentication (`eken_accounts_registry`), SHA-256 verification without per-user salt, order histories, and carts reside in browser `localStorage`/`sessionStorage`. Cleared if site data is wiped; unsuitable for production payments without a server. | **Critical** |
| **Checkout & Payment Flow Excluded** | Feature Scope | Intentional in current release (`D-02`, `D-03`): Cart calculates `SHIPPING=0`, `TAX=0` and shows *"Continue Shopping"* instead of a checkout/payment gateway. Orders in `AccountModal` are read-only seed records. | **High** |
| **Client-Side Reset Password Simulator** | Auth / UX | `AccountModal` *"Forgot Password"* simulates clicking an email reset link directly inside the modal because there is no SMTP / email dispatch service. | **High** |
| **Duplicate Seed Order ID in `orders.js`** | Data Integrity | `orders.js` uses `'EKEN-8924'` for both `aditya@example.com` and `patron@example.com` (safe per-user because `getOrdersByCustomerEmail` isolates by email, though globally non-unique IDs should be avoided if moved to SQL). | **Medium** |
| **Tag Filter Visibility Cap** | Discovery UX | Desktop sidebar displays the top 18 tags by frequency (`availableTags.slice(0, 18)`), while the mobile drawer `<select>` and inline search expose all tags. Adding a *"Show all tags"* toggle on desktop would expose niche tags directly. | **Low** |
| **Wishlist Clear Without Modal** | UX Consistency | `CartPage` opens `ConfirmationModal` before `"Clear All Items"`, whereas `WishlistPage` clears immediately via `"Clear Wishlist"` and shows a toast. Adding a confirmation modal to `WishlistPage` would unify destructive confirmation UX. | **Low** |
| **Legacy Unused Static Image Files** | Asset Hygiene | `public/assets/images/` and `public/assets/real/gemini/` still contain earlier unused asset generations alongside the active `public/assets/real/gemini2/` and `studio core images/`. Keeping them preserves fallback safety, though pruning unused files would shrink `dist/`. | **Low** |

---

## SECTION 9 — Implementation History (Current Audit & Corrections)

| Task | Original Issue | Root Cause | Files Modified / Created | Changes Made | Testing Performed | Status |
|---|---|---|---|---|---|---|
| **Task 01: Sort Persistence** | Navigating to a product and returning kept category/seller filters but lost the selected sort order. | `sortBy` and `inStockOnly` lived in local `useState` in `ProductsPage` & `CategoryPage` instead of URL query params. | `src/pages/ProductsPage.jsx`, `src/pages/CategoryPage.jsx` | Persisted `sort`, `inStock`, and `tag` in `useSearchParams()`; added Sort & Tag active pills and inline keyword input. | Playwright live test: set `category=dining` + `sort=price-asc`, opened product, called `page.goBack()`, verified URL and sort dropdown restored identically. | **Completed & Verified** |
| **Task 02: User-Scoped Cart & Wishlist** | Logging out / switching accounts left previous user's items visible in Cart and Wishlist. | `CartContext` and `WishlistContext` used shared global keys (`eken_v3_cart`, `eken_v3_wishlist`) without observing `AuthContext`. | `src/utils/userStorage.js` (new), `src/context/AuthContext.jsx`, `src/context/CartContext.jsx`, `src/context/WishlistContext.jsx`, `src/components/auth/AccountModal.jsx`, `src/pages/CartPage.jsx`, `src/pages/WishlistPage.jsx` | Implemented `getHost`, `getId`, `getValue`, `setValue`, `clearUserStorage`; bound carts/wishlists strictly to `user.id`; cleared active state on logout while preserving saved user data for re-login; added `deleteAccount`; added signed-out empty states. | Playwright multi-user flow: User A added `prod-01` → logged out (cleared) → User B saw empty cart & added `prod-17` → User A logged back in and restored exact `prod-01` cart & wishlist. | **Completed & Verified** |
| **Task 03: Quantity Restrictions** | Users could add unlimited quantities regardless of furniture size/category. | No max-quantity validation existed in `CartContext` or UI selectors. | `src/utils/quantityLimits.js` (new), `src/context/CartContext.jsx`, `src/pages/ProductDetailPage.jsx`, `src/pages/CartPage.jsx`, `src/components/ui/ProductCard.jsx`, `src/pages/WishlistPage.jsx` | Centralized limit rules (`5` large furniture, `10` lounge/armchairs, `15` dining chairs/stools); enforced in context and UI with warning notifications. | Playwright tested capping `prod-01` at 5 (detail & cart), `prod-05` at 10, `prod-17` at 15, plus `role="alert"` warnings. | **Completed & Verified** |
| **Task 04: Cart Studio Info** | Shopping cart omitted studio location, contact options, and profile links for each product. | `CartPage.jsx` rendered only title, unit price, and lead time without looking up `sellers`. | `src/pages/CartPage.jsx` | Joined `sellers` by `item.product.sellerId`; rendered studio name link, location, `tel:` & `mailto:` per item plus an Atelier Concierge sidebar summary. | Playwright inspected `/cart` for `Taru Craft Atelier`, `Jodhpur, Rajasthan`, `curator@taruatelier.in`, and verified clicking profile link navigated to `/seller/atelier-taru`. | **Completed & Verified** |
| **Task 05: Footer Review Slider** | A white translucent vertical line crossed review cards when scrolling / pressing Previous review. | Two `absolute` `from-[#FAF8F5] to-transparent` gradient mask divs lived inside the scrolling `overflow-x-hidden` track and `handleScroll('left')` stalled at `scrollLeft=0`. | `src/components/home/CustomerReviewSection.jsx` | Removed translucent overlay masks; added `trackRef` half-width wrap-around scroll handling for seamless Prev/Next navigation; fixed `h-15` typo. | Playwright scrolled reviews forward and backward, confirmed `0` translucent masks in DOM, and visually verified clean screenshot. | **Completed & Verified** |
| **Task 06: Studio Email Display** | Product page email button showed generic `"Email Atelier"` text without showing the actual email ID. | `ProductDetailPage.jsx` and `SellerDetailPage.jsx` hid `seller.email` inside `href` only. | `src/pages/ProductDetailPage.jsx`, `src/pages/SellerDetailPage.jsx` | Rendered actual `seller.email` on `mailto:` button; added click reveal + clipboard copy feedback on `ProductDetailPage`. | Playwright verified `mailto:curator@taruatelier.in` href, visible text, and inline email reveal on click. | **Completed & Verified** |
| **Task 07: Product Names, Images & Tags** | 12+ products had mismatched/duplicated images, inaccurate names/descriptions, no `tags` array, and `workspace` category used a bench photo. | Previous automated generator reused or misassigned image indices and lacked `tags` and `furnitureType`. | `src/data/products.js`, `src/data/categories.js`, `src/data/reviews.js`, `src/pages/ProductsPage.jsx`, `src/pages/ProductDetailPage.jsx` | Assigned 40 unique non-overlapping `gemini2` image sets; corrected names/descriptions (`prod-03`, `prod-04`, `prod-07`, `prod-14`, `prod-18`, `prod-20`, `prod-21`, `prod-27`, `prod-28`, `prod-30`, `prod-33`, `prod-34`, `prod-37`, `prod-38`); added `furnitureType` & `tags[]`; fixed `categories.js` counts/cover & `reviews.js` studio sync. | `verify-all.cjs` confirmed 40/40 unique primary images, 40/40 tags & types, 86/86 assets exist on disk; Playwright verified `?tag=Rattan%20Cane` returns 17 pieces. | **Completed & Verified** |
| **Phase 3 UI/UX Fixes** | Hero Tailwind typo (`sm:6xl`), stale `ImageWithFallback` error state on image change, stale `ProductDetailPage` qty/gallery state on product switch, missing `focus-within` Quick Add, scratch HTML files in `public/`. | Minor component oversight during rapid feature additions. | `src/pages/HomePage.jsx`, `src/components/ui/ImageWithFallback.jsx`, `src/pages/ProductDetailPage.jsx`, `src/components/ui/ProductCard.jsx`, `src/components/common/ConfirmationModal.jsx` | Fixed `sm:text-6xl`, added `src` reset in `ImageWithFallback`, added `id` reset in `ProductDetailPage`, added `group-focus-within`, focused Cancel button in `ConfirmationModal`, removed 3 scratch HTML files from `public/`. | Verified via `eslint .`, `vite build`, and mobile (`375×812`) zero horizontal overflow check. | **Completed & Verified** |
