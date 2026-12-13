# EKEN V3 — Component, Service & Feature Inventory

Complete code inventory verified against `d:\eken-v3\src` and `d:\eken-v3\scripts`.

---

## 1. Entry Points & Routing (`src/`)

| File | Responsibility | Key Dependencies | Status |
|---|---|---|---|
| `src/main.jsx` | Mounts React 18 `createRoot` with `BrowserRouter` and global `index.css`. | `react-dom/client`, `react-router-dom`, `App.jsx` | Active & Verified |
| `src/App.jsx` | Wraps application in `AuthProvider`, `NotificationProvider`, `CartProvider`, `WishlistProvider`, and configures all 9 `<Route>` paths inside `<Layout>`. | All Context Providers, `Layout.jsx`, Page Components | Active & Verified |
| `src/index.css` | Tailwind layers plus brand CSS custom properties (`--color-canvas`, `--color-walnut`, etc.), marquee keyframe `@keyframes marquee-ltr`, and focus rules. | Tailwind CSS `3.4.19` | Active & Verified |
| `index.html` | HTML document shell loading Google Fonts (`Playfair Display`, `Plus Jakarta Sans`) and root mount point. | Google Fonts | Active & Verified |

### Configured Routes
- `/` -> `HomePage`
- `/products` -> `ProductsPage`
- `/category/:slug` -> `CategoryPage`
- `/product/:id` -> `ProductDetailPage`
- `/cart` -> `CartPage`
- `/wishlist` -> `WishlistPage`
- `/sellers` -> `SellersPage`
- `/seller/:id` -> `SellerDetailPage`
- `*` -> `NotFoundPage`

---

## 2. Pages (`src/pages/`)

| Component | File | Key Responsibilities & Methods | Dependencies | Status |
|---|---|---|---|---|
| `HomePage` | `src/pages/HomePage.jsx` | Hero showcase, `eken-brand-spotlight.png` spotlight feature, category entry cards, featured product curations, atelier highlights, editorial story blocks. | `categories.js`, `products.js`, `sellers.js`, `ProductCard`, `SellerCard`, `ImageWithFallback` | Active & Verified |
| `ProductsPage` | `src/pages/ProductsPage.jsx` | Full 40-piece catalog with multi-criteria URL-persisted filters (`category`, `seller`, `tag`, `search`, `inStock`, `sort`), `updateFilter`, `clearAllFilters`, responsive mobile filter drawer. | `products.js`, `categories.js`, `sellers.js`, `sortProducts.js`, `ProductCard` | Active & Verified |
| `CategoryPage` | `src/pages/CategoryPage.jsx` | Architectural room view filtered by category `slug`, URL-persisted `sort` (`useSearchParams`), 404 fallback if slug missing. | `categories.js`, `products.js`, `sortProducts.js`, `ProductCard`, `NotFoundPage` | Active & Verified |
| `ProductDetailPage` | `src/pages/ProductDetailPage.jsx` | 4:5 image gallery + thumbnails, atelier attribution (`seller`), SKU & tags (navigable to `/products?tag=...`), quantity stepper obeying `getQuantityRule`, auth-gated Add to Cart & Wishlist toggle, `mailto:` + click-to-copy inquiry (`handleEmailRevealAndCopy`), related pieces. | `products.js`, `sellers.js`, `categories.js`, `quantityLimits.js`, `useAuth`, `useCart`, `useWishlist`, `useNotification` | Active & Verified |
| `CartPage` | `src/pages/CartPage.jsx` | Auth-isolated shopping bag, 44x44px quantity steppers enforcing `getMaxPurchaseQuantity` & `validateCartQuantityUpdate`, `ConfirmationModal` on `< 1` / trash / Clear All, atelier info/location/email/phone & profile links per item, minor-unit arithmetic totals (`SHIPPING = 0`, `TAX_RATE = 0`), Continue Shopping link (checkout excluded). | `useCart`, `sellers.js`, `quantityLimits.js`, `formatPrice.js`, `ConfirmationModal`, `useNotification` | Active & Verified |
| `WishlistPage` | `src/pages/WishlistPage.jsx` | Auth-isolated saved pieces grid, Move to Cart (auth & quantity-limit validated), Remove item, Clear Wishlist protected by `ConfirmationModal`. | `useWishlist`, `useCart`, `useAuth`, `useNotification`, `ConfirmationModal`, `ProductCard` | Active & Verified |
| `SellersPage` | `src/pages/SellersPage.jsx` | Directory grid of all 5 master woodworking ateliers using `SellerCard`. | `sellers.js`, `products.js`, `SellerCard` | Active & Verified |
| `SellerDetailPage` | `src/pages/SellerDetailPage.jsx` | Atelier profile header, location, craft philosophy, clickable `featuredPiece` badge linked to `/product/:id`, direct `mailto:`/`tel:` actions, URL-sorted catalog of that atelier's products. | `sellers.js`, `products.js`, `sortProducts.js`, `ProductCard`, `NotFoundPage` | Active & Verified |
| `NotFoundPage` | `src/pages/NotFoundPage.jsx` | Editorial 404 recovery view with navigation links back to Home and Full Catalogue. | `react-router-dom` | Active & Verified |

---

## 3. Components (`src/components/`)

### Auth & Common Modals
| Component | File | Responsibilities | Status |
|---|---|---|---|
| `AccountModal` | `src/components/auth/AccountModal.jsx` | Portal modal supporting Sign In, Sign Up, Forgot Password simulator (`requestPasswordReset`), New Password reset (`resetPassword`), authenticated customer profile with initials, seed/stored architectural orders, Sign Out, and `ConfirmationModal`-gated permanent account deletion (`deleteAccount`). | Active & Verified |
| `AuthPromptModal` | `src/components/auth/AuthPromptModal.jsx` | Portal prompt intercepting guest Cart/Wishlist mutations with Log In / Create Account / Close actions. | Active & Verified |
| `ConfirmationModal` | `src/components/common/ConfirmationModal.jsx` | Accessible `role="alertdialog"` modal for destructive cart removals, clear cart/wishlist actions, and permanent account deletion. Moves focus to Cancel button on open and closes on `Escape`. | Active & Verified |
| `ToastContainer` | `src/components/common/ToastContainer.jsx` | Renders stack of up to 3 dismissible live toast notifications (`info`, `success`, `warning`, `error`). | Active & Verified |

### Layout & Home Sections
| Component | File | Responsibilities | Status |
|---|---|---|---|
| `Layout` | `src/components/layout/Layout.jsx` | Page frame assembling `Navbar`, `<main>{children}</main>`, `CustomerReviewSection`, `Footer`, `AuthPromptModal`, `AccountModal`, and `ToastContainer`. | Active & Verified |
| `Navbar` | `src/components/layout/Navbar.jsx` | Sticky header with category links, ateliers link, collapsible search bar (`Escape` dismiss + instant match suggestions), user account/initials trigger, wishlist count badge, and cart total-quantity (`D-04`) badge. | Active & Verified |
| `Footer` | `src/components/layout/Footer.jsx` | Multi-column editorial footer with collection links, studio links, support contact info, copyright, and local-state newsletter confirmation form (no backend submission). | Active & Verified |
| `ScrollToTop` | `src/components/layout/ScrollToTop.jsx` | Safe `window.scrollTo(0, 0)` on pathname changes (replaces `ScrollRestoration` which crashes in `BrowserRouter`). | Active & Verified |
| `CustomerReviewSection` | `src/components/home/CustomerReviewSection.jsx` | Duplicated 9-review infinite left-to-right marquee track above footer with Play/Pause toggle and matrix-aware Prev/Next wrap controls (`DOMMatrixReadOnly`), dynamic patron initials, verified product link, and studio attribution. | Active & Verified |

### UI Cards & Media
| Component | File | Responsibilities | Status |
|---|---|---|---|
| `ProductCard` | `src/components/ui/ProductCard.jsx` | 4:5 catalog card showing secondary-image hover swap, wishlist heart button, quick Add to Cart button (auth-gated via `requireAuth` + quantity limit feedback), studio badge, and minor-unit price formatting. | Active & Verified |
| `SellerCard` | `src/components/ui/SellerCard.jsx` | Master atelier summary card with piece count, specialty metadata, studio profile link (`/seller/:id`), and URL-encoded `mailto:` inquiry link. | Active & Verified |
| `ImageWithFallback` | `src/components/ui/ImageWithFallback.jsx` | Clean image wrapper with fallback placeholder card on `onError` so missing/broken imagery never collapses layout geometry. | Active & Verified |

---

## 4. Context Providers & Hooks (`src/context/`, `src/hooks/`)

| Module | Exports | Responsibilities & Key Functions | Status |
|---|---|---|---|
| `src/context/AuthContext.jsx` | `AuthContext`, `AuthProvider` | `signIn`, `signUp`, `requestPasswordReset`, `resetPassword` (enforces `pendingResetTokens`), `signOut`, `deleteAccount` (also invokes `clearUserStorage`), `getUserOrders`, `requireAuth`, `openAccountModal`. Dual `userId` + `email` check during session hydration. | Active & Verified (Client-only Auth) |
| `src/context/CartContext.jsx` | `CartContext`, `CartProvider` | User-scoped `cart` persistence via `userStorage`, `sanitizeStoredCart` (drops invalid catalog IDs & restores authoritative catalog pricing), `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `getItemQuantity`, `totalItems` (sum of quantities), minor-unit totals (`subtotal`, `shipping`, `tax`, `total`, `notice`). | Active & Verified |
| `src/context/WishlistContext.jsx` | `WishlistContext`, `WishlistProvider` | User-scoped `wishlist` persistence via `userStorage`, `sanitizeStoredWishlist`, `toggleWishlist`, `isInWishlist`, `removeFromWishlist`, `clearWishlist`, `totalWishlistItems`. | Active & Verified |
| `src/context/NotificationContext.jsx` | `NotificationContext`, `NotificationProvider` | `showNotification`, `dismissNotification`, `clearAllNotifications`, capped at 3 visible notifications with tracked auto-dismiss timers (`timersRef`) cleared on dismiss/unmount. | Active & Verified |
| `src/hooks/useAuth.js` | `useAuth` | Typed context consumer hook guarding against usage outside `AuthProvider`. | Active & Verified |
| `src/hooks/useCart.js` | `useCart` | Typed context consumer hook guarding against usage outside `CartProvider`. | Active & Verified |
| `src/hooks/useWishlist.js` | `useWishlist` | Typed context consumer hook guarding against usage outside `WishlistProvider`. | Active & Verified |
| `src/hooks/useNotification.js` | `useNotification` | Typed context consumer hook guarding against usage outside `NotificationProvider`. | Active & Verified |
| *(Removed)* `src/hooks/useLocalStorage.js` | *(Deleted)* | Unused generic `localStorage` hook with zero references across codebase. | **Removed in Audit Cleanup** |

---

## 5. Utilities & Domain Data (`src/utils/`, `src/data/`, `scripts/`)

### Utilities (`src/utils/`)
| File | Exported Functions / Constants | Purpose | Status |
|---|---|---|---|
| `src/utils/userStorage.js` | `getHost`, `getId`, `buildUserKey`, `getValue`, `setValue`, `removeValue`, `clearUserStorage`, `clearLegacySharedStorage` | Namespaces persistent storage (`eken_kv_v1::<host>::<userId>::<key>`) so accounts never leak or mix data, while keeping logout non-destructive for saved user carts/wishlists. | Active & Verified |
| `src/utils/quantityLimits.js` | `QUANTITY_LIMIT_RULES`, `getQuantityRule`, `getMaxPurchaseQuantity`, `validateCartQuantityAddition`, `validateCartQuantityUpdate` | Centralizes per-category purchase caps (`5` large furniture, `10` lounge/accent chairs, `15` dining chairs & stools). | Active & Verified |
| `src/utils/authCrypto.js` | `hashPassword`, `getInitials`, `validateEmail`, `validatePassword` | Uses native SubtleCrypto SHA-256 hex digest (falls back cleanly if non-HTTPS SubtleCrypto unavailable), initial extraction, email & >=8 char password validation. | Active & Verified |
| `src/utils/formatPrice.js` | `SHIPPING_MINOR_UNITS`, `TAX_RATE`, `formatPrice`, `calculateSubtotal`, `calculateTotal` | Formats INR integers (`paise` minor units -> `₹XX,XXX`) cleanly with `Intl.NumberFormat('en-IN')`. | Active & Verified |
| `src/utils/sortProducts.js` | `sortProducts`, `SORT_LABELS` | Pure product comparator for `featured`, `popularity`, `price-asc`, `price-desc`, and `name`. | Active & Verified |

### Domain Data Modules (`src/data/`)
| File | Contents | Key Notes |
|---|---|---|
| `src/data/products.js` | 40 products (`prod-01` .. `prod-40`) | Integer minor-unit `price`, unique primary image paths in `/assets/real/gemini2/`, `sellerId`, `categoryId`, `furnitureType`, `tags`, dimensions, `leadTime`, `popularity` (0–100). |
| `src/data/sellers.js` | 5 ateliers (`atelier-taru`, `veedhi-woodcraft`, `shilp-bengal`, `deccan-joinery`, `sahyadri-design`) | Location, contact email/phone, craft narrative, corrected `featuredPiece` titles owned by each studio. |
| `src/data/categories.js` | 5 categories (`living-room`, `dining`, `bedroom`, `workspace`, `decor`) | Slugs, names, imagery, editorial descriptions. |
| `src/data/reviews.js` | 9 patron reviews (`rev-01` .. `rev-09`) | Reviewer name/city, rating, verified product ID, review copy. |
| `src/data/orders.js` | `initialOrders` (3 seed orders: `EKEN-8924`, `EKEN-8910`, `EKEN-8931`), `getOrdersByCustomerEmail` | Seed orders with unique IDs filtered strictly by authenticated customer email. |

### Project Scripts (`scripts/`)
- **Active:** `scripts/verify-all.cjs` — Automated verification suite invoked by `npm run test` (64 static & data integrity assertions across 11 sections).
- **Legacy / Unused by `package.json`:** `create-inspector.cjs`, `create-matcher.cjs`, `create-remaining.cjs`, `dump-all-products.cjs`, `extract.cjs`, `format-products.cjs`, `generate-products.cjs`, `inspect-matching.cjs`, `parse-products.cjs`, `print-all-prompts.cjs`, `products_dump.json`, `prompt_alignment.md`. Retained untouched for historical reference.
