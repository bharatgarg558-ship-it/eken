# EKEN V3 — Folder Structure, Component Architecture & Communication Guide

This guide explains **where every file lives**, **how EKEN boots from line 1**, **what every single component does internally (all 12 aspects)**, and **how data travels between components**.

---

## 1. Complete Folder & File Structure (`d:\eken-v3`)

| Folder / File | Purpose | What It Contains | Why It Is Needed |
|---|---|---|---|
| `index.html` | HTML document shell | `<div id="root">`, Google Fonts links, `<script src="/src/main.jsx">` | Entry HTML document browsers parse before booting React. |
| `package.json` | Project manifest | Dependencies (`react`, `react-dom`, `react-router-dom`, `lucide-react`) & CLI scripts | Controls npm packages and commands (`dev`, `build`, `lint`, `test`). |
| `vite.config.js` | Vite build config | React plugin setup | Lets Vite transform `.jsx` files cleanly. |
| `tailwind.config.js` | Design system tokens | Color palette variables, font families, custom ratios (`4/5`, `golden`), box shadows | Shares uniform styling vocabulary across every JSX component. |
| `eslint.config.js` | Code quality rules | React Hooks rules, React Refresh checks, globals | Catches hook dependency mistakes and stale JS bugs before runtime. |
| `public/assets/` | Static asset folder | Product photography (`real/gemini2/`), brand spotlight, category/hero visuals | Served verbatim at `/assets/...` paths without JS bundling overhead. |
| `src/main.jsx` | JS execution entry point | `createRoot(...).render(<StrictMode><App /></StrictMode>)`, `./index.css` import | Connects React virtual DOM to `<div id="root">`. |
| `src/index.css` | Global CSS styles | Tailwind directives, `:root` CSS variables, `:focus-visible`, `@keyframes marquee-ltr` | Loads design tokens and continuous slider animations globally. |
| `src/App.jsx` | App shell & routing table | Provider pyramid (`BrowserRouter` -> `NotificationProvider` -> `AuthProvider` -> `CartProvider` -> `WishlistProvider` -> `Layout` -> `Routes`) | Defines context scope order and maps all URL paths to page components. |
| `src/context/` | Global reactive state | `AuthContext.jsx`, `CartContext.jsx`, `WishlistContext.jsx`, `NotificationContext.jsx` | Eliminates prop drilling across navbar, pages, and modals. |
| `src/hooks/` | Context accessors | `useAuth.js`, `useCart.js`, `useWishlist.js`, `useNotification.js` | Ergonomic imports with helpful runtime error messages if used outside Providers. |
| `src/utils/` | Pure business logic | `userStorage.js`, `quantityLimits.js`, `authCrypto.js`, `formatPrice.js`, `sortProducts.js` | Reusable logic tested independently of JSX rendering. |
| `src/data/` | Static catalog dataset | `products.js` (40 items), `sellers.js` (5 studios), `categories.js` (5 rooms), `reviews.js` (9 reviews), `orders.js` | Replaces a backend DB API in this frontend-only storefront. |
| `src/components/auth/` | Authentication UI | `AccountModal.jsx`, `AuthPromptModal.jsx` | Handles sign-in/up, password recovery simulator, profile, and guest interception. |
| `src/components/common/` | Reusable feedback UI | `ConfirmationModal.jsx`, `ToastContainer.jsx` | Portal-rendered confirmation dialogs and auto-dismissing notifications. |
| `src/components/home/` | Editorial showcase section | `CustomerReviewSection.jsx` | Renders interactive infinite review marquee immediately above the footer. |
| `src/components/layout/` | Persistent chrome | `Layout.jsx`, `Navbar.jsx`, `Footer.jsx`, `ScrollToTop.jsx` | Wraps every route with shared navigation, search, reviews, and footer. |
| `src/components/ui/` | Storefront cards & media | `ProductCard.jsx`, `SellerCard.jsx`, `ImageWithFallback.jsx` | Reusable gallery cards with hover states and image-error fallbacks. |
| `src/pages/` | Route views | `HomePage`, `ProductsPage`, `CategoryPage`, `ProductDetailPage`, `CartPage`, `WishlistPage`, `SellersPage`, `SellerDetailPage`, `NotFoundPage` | Top-level screens matched by React Router `<Route>`. |
| `scripts/` | Verification & legacy scripts | Active: `verify-all.cjs` (64 automated checks via `npm run test`). Legacy: 12 one-off catalog migration helpers | Automates regression verification of business invariants and file integrity. |

*(Note: There is **no `services/` directory**, **no `backend/` directory**, and **no database folder** because EKEN V3 runs purely in the browser.)*

---

## 2. How Execution Starts (Boot Trace)

1. The browser loads `index.html` and runs `<script type="module" src="/src/main.jsx">`.
2. [src/main.jsx](file:///d:/eken-v3/src/main.jsx) imports `./index.css`, finds `#root`, and mounts `<App />`.
3. [src/App.jsx](file:///d:/eken-v3/src/App.jsx) mounts providers in a strict dependency order:
   - **`BrowserRouter`** first so every nested component can use React Router hooks (`useNavigate`, `useSearchParams`).
   - **`NotificationProvider`** next so auth or cart errors can call `showNotification()`.
   - **`AuthProvider`** next so `CartProvider` and `WishlistProvider` can call `useAuth()` to know *which user* is currently signed in!
   - **`CartProvider`** and **`WishlistProvider`** read `user` from `useAuth()`, hydrate isolated `localStorage` data via `userStorage.js`, and keep quantities strictly sanitized.
4. Inside those providers, `<Layout>` renders sticky `<Navbar />`, the matching page inside `<main id="main-content">`, `<CustomerReviewSection />`, `<Footer />`, and global portals (`<ToastContainer />`, `<AuthPromptModal />`, and `<AccountModal />` mounted inside `Navbar`).

---

## 3. Complete Component-by-Component Explanation

### Group A — Authentication & Session Components

#### 1. `AuthProvider` (`src/context/AuthContext.jsx`)
- **What it is:** A React Context Provider component managing patron identity, session persistence, password hashing, simulated reset tokens, and modal triggers.
- **Why it exists:** Dozens of components (`Navbar`, `ProductCard`, `ProductDetailPage`, `CartPage`, `WishlistPage`) need to know whether a user is logged in and trigger the login modal consistently.
- **What it does:** Exposes `user`, `isAuthenticated` (`Boolean(user)`), `isLoading`, `error`, `signIn`, `signUp`, `requestPasswordReset`, `resetPassword`, `signOut`, `deleteAccount`, `getUserOrders`, `requireAuth`, `openAccountModal`, `closeAccountModal`, `openAuthPrompt`, `closeAuthPrompt`.
- **How it works internally:**
  - Seeds 2 default patron accounts (`DEFAULT_SEED_USERS`: `user-aditya-sharma` and `user-patron-default`) into `localStorage['eken_accounts_registry']` on first load.
  - On mount (`useEffect`), checks `localStorage` then `sessionStorage` for `eken_auth_session` and verifies **both** `u.id === session.userId` **and** case-insensitive `u.email === session.email` against the registry.
  - Uses `pendingResetTokens` (`useState({})`) to store one-time `crypto.randomUUID()` reset tokens keyed by normalized email.
- **Actual code (`requireAuth` & `deleteAccount`, `src/context/AuthContext.jsx`):**
  ```jsx
  const requireAuth = useCallback(
    (onAuthenticatedCallback) => {
      if (user) {
        if (typeof onAuthenticatedCallback === 'function') {
          onAuthenticatedCallback(user);
        }
        return true;
      }
      setIsAuthPromptOpen(true);
      return false;
    },
    [user]
  );
  ```
  - *Line-by-line:* If `user` exists in state, `requireAuth` runs the passed callback immediately (e.g., adding to cart) and returns `true`. If `user` is `null` (guest), it skips the mutation, flips `isAuthPromptOpen` to `true`, and returns `false`.
- **Data received / returned:** Wraps `{ children }` props; exposes `AuthContext.Provider` value object.
- **Hooks & dependencies:** `useState`, `useEffect`, `useCallback`, `hashPassword`, `validateEmail`, `validatePassword`, `clearUserStorage`, `initialOrders`.
- **Communicates with:** `Navbar`, `AccountModal`, `AuthPromptModal`, `CartProvider`, `WishlistProvider`, `ProductCard`, `ProductDetailPage`, `WishlistPage`.
- **If removed:** Login, registration, session persistence, and per-user data isolation would stop functioning completely.
- **Reusable?** Application-wide singleton provider (`src/App.jsx`).

#### 2. `AccountModal` (`src/components/auth/AccountModal.jsx`)
- **What it is:** A `createPortal`-rendered multi-view modal dialog for Sign In, Sign Up, Forgot Password, Set New Password, and Authenticated Customer Profile.
- **Why it exists:** Lets users sign in, register, reset passwords, view seeded orders, sign out, or permanently delete their account from any route without losing their current page scroll/URL context.
- **What it does:** Renders 1 of 4 views (`auth` tabs `signin`/`signup`, `forgot`, `reset`, or logged-in profile with `ConfirmationModal`).
- **How it works internally:**
  - Clears `signInPassword` unconditionally after every `handleSignInSubmit` attempt (success or failure), clears all password/reset states inside `useEffect` whenever `isOpen` changes to `false`, and clears credentials inside the `SIGN OUT` button handler so a subsequent user never sees leftover plaintext in `#signin-password`.
  - Renders via `createPortal(..., document.body)` so sticky headers never clip the backdrop.
- **Props received:** `{ isOpen, onClose, initialTab = 'signin' }`.
- **Hooks used:** `useState`, `useEffect`, `useAuth`, `useNotification`.
- **Communicates with:** Triggered by `Navbar`; delegates auth actions to `AuthContext`; opens nested `ConfirmationModal` before `deleteAccount()`.
- **If removed:** Users could never sign in, sign up, recover accounts, or sign out through the UI.
- **Reusable?** Single modal mounted by `Navbar.jsx`.

#### 3. `AuthPromptModal` (`src/components/auth/AuthPromptModal.jsx`)
- **What it is:** Intercept modal shown when an unauthenticated visitor attempts a Cart or Wishlist action.
- **Why it exists:** Prevents silent failures or corrupt guest carts by clearly inviting the user to Log In or Create Account before saving data.
- **How it works internally:** Subscribes to `isAuthPromptOpen`, `closeAuthPrompt`, and `openAccountModal` from `useAuth()`. Clicking **Log In** closes itself and calls `openAccountModal('signin')`; **Create Account** calls `openAccountModal('signup')`; `Escape` dismisses cleanly.
- **If removed:** Clicking "Quick Add" or Wishlist hearts as a guest would do nothing silently.
- **Reusable?** Mounted once globally in [Layout.jsx](file:///d:/eken-v3/src/components/layout/Layout.jsx).

---

### Group B — Product Discovery & Catalog Components

#### 4. `ProductsPage` (`src/pages/ProductsPage.jsx`)
- **What it is:** The full 40-piece filterable & sortable catalog page (`/products`).
- **Why it exists:** Acts as the central discovery engine where patrons combine keyword search, room space, woodworking studio, tag pills, stock availability, and sorting.
- **How it works internally:** Reads **all** filter/sort state directly from `useSearchParams()`:
  ```jsx
  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && !(key === 'sort' && value === 'featured')) {
      next.set(key, String(value));
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };
  ```
  - *Line-by-line:* Clones existing URL query parameters, sets or removes `key` (omitting `sort=featured` since `'featured'` is default), and updates browser URL history cleanly. When the user visits `/product/prod-01` and hits **Browser Back**, the URL `?sort=price-asc&tag=Teak%20Wood` restores `ProductsPage` identically!
  - Uses `useMemo` for `availableTags` (frequency-sorted tag counts), `filteredProducts`, and `sortedProducts`.
- **Communicates with:** `Navbar` (receives `?search=...`), `ProductDetailPage` (links from cards and `?tag=...` links back here), renders `<ProductCard />`.
- **If removed:** No browse-all catalog, multi-filter sidebar, or URL-persisted search experience would exist.
- **Reusable?** Route page for `/products`.

#### 5. `CategoryPage` (`src/pages/CategoryPage.jsx`)
- **What it is:** Room-specific showcase page (`/category/:slug`).
- **Why it exists:** Gives each architectural space (`living-room`, `dining`, `bedroom`, `workspace`, `decor`) an editorial hero banner and filtered grid.
- **How it works internally:** Extracts `:slug` via `useParams()`, finds matching category record, filters `products` by `categoryId === category.id`, validates URL `?sort=` against `VALID_SORT_VALUES` (`useSearchParams`), and sorts immutably via `sortProducts()`. Renders a clean `"Space Not Found"` screen if `slug` is invalid.
- **If removed:** Clicking category cards on `HomePage` or the `Spaces` navbar dropdown would lead to 404.

#### 6. `ProductDetailPage` (`src/pages/ProductDetailPage.jsx`)
- **What it is:** Single furniture creation view (`/product/:id`).
- **Why it exists:** Displays complete product specs (4:5 image gallery, dimensions, wood materials, lead time, popularity score, tags), direct studio attribution/email contact, quantity stepper obeying category limits, and Wishlist/Cart actions.
- **How it works internally:**
  - Resets `selectedImageIndex`, `quantity`, `addedNotice`, `limitNotice`, `emailRevealed` inside `useEffect(..., [id])` when switching between product IDs.
  - Reads category rules dynamically via `getQuantityRule(product)` (e.g., max `5`, `10`, or `15`), prevents incrementing past `maxQty`, avoids showing simultaneous added + limit banners if `addItem` caps (`if (result.capped)` returns early with `"View Cart"` shortcut), and exposes clickable `<a href="mailto:...">` + clipboard copy (`handleEmailRevealAndCopy`).
- **If removed:** Users could not inspect descriptions, dimensions, multi-angle photos, or email ateliers for a piece.

#### 7. `ProductCard` (`src/components/ui/ProductCard.jsx`)
- **What it is:** Compact `4:5` catalog card rendered inside grids on `HomePage`, `ProductsPage`, `CategoryPage`, `SellerDetailPage`, and `ProductDetailPage` (related items).
- **Props received:** `{ product }` (single catalog object).
- **How it works internally:** Resolves associated `seller` from `sellers.js` by `product.sellerId`; protects Wishlist heart button and hover `Quick Add` button via `requireAuth(() => ...)`; displays warning toast if `addItem(product, 1)` hits the product's quantity cap.
- **Reusable?** Yes—reused across 5 separate pages.

#### 8. `ImageWithFallback` (`src/components/ui/ImageWithFallback.jsx`)
- **What it is:** Fault-tolerant lazy image container.
- **Why it exists:** Prevents broken browser image icons or collapsing layout boxes if an asset URL fails to load or is missing.
- **How it works internally:** Tracks `[error, setError]` and `[loaded, setLoaded]` (reset whenever `src` changes). Shows an animated pulse skeleton before `onLoad`, fades image in on load, and switches to a styled inline architectural SVG placeholder on `onError` or empty `src`.
- **Reusable?** Yes—used across `HomePage`, `ProductCard`, `SellerCard`, `CategoryPage`, `ProductDetailPage`, `SellerDetailPage`, `CartPage`, `WishlistPage`, and `CustomerReviewSection`.

---

### Group C — Shopping Cart & Wishlist Components

#### 9. `CartProvider` (`src/context/CartContext.jsx`) & `CartPage` (`src/pages/CartPage.jsx`)
- **What they are:** `CartProvider` holds user-scoped cart state, catalog integrity validation, quantity math, and totals; `CartPage` (`/cart`) renders the interactive bag UI.
- **How `sanitizeStoredCart` protects integrity (`CartContext.jsx`):**
  ```jsx
  const catalogProduct = products.find((p) => p.id === entry.product.id);
  if (!catalogProduct || seenIds.has(catalogProduct.id)) {
    cleaned = true;
    continue;
  }
  seenIds.add(catalogProduct.id);
  const maxQty = getMaxPurchaseQuantity(catalogProduct);
  const rawQty = Math.floor(Number(entry.quantity) || 1);
  const qty = Math.min(maxQty, Math.max(1, rawQty));
  ```
  - *Line-by-line:* Rejects non-existent/tampered product IDs missing from `products.js`, removes duplicates via `seenIds`, clamps stored quantities to category caps, and replaces any tampered local `price` with `catalogProduct.price`.
- **How `CartPage` prevents accidental deletion & shows atelier data:**
  - Uses 44x44px (`w-11 h-11`) steppers. Decreasing quantity below `1` or clicking Trash sets `pendingRemovalItem`, opening `ConfirmationModal` (`"Remove this product?"`).
  - Displays each item's creative studio name (linked to `/seller/:id`), location, `tel:` link, and `mailto:` inquiry link, plus a consolidated `Atelier Concierge` card in the sidebar.
  - Excludes Checkout button intentionally (`D-03`) and shows `"Shipping and tax are not included in this version."` (`D-02`).

#### 10. `WishlistProvider` (`src/context/WishlistContext.jsx`) & `WishlistPage` (`src/pages/WishlistPage.jsx`)
- **What they are:** Manage per-user saved favorites with `toggleWishlist`, `removeFromWishlist`, `clearWishlist`, and Move-to-Cart functionality.
- **How they work internally:** `WishlistProvider` mirrors `CartProvider`'s strict `activeUserId` isolation and `sanitizeStoredWishlist` catalog verification. `WishlistPage` renders distinct states for unauthenticated visitors (`Log In / Create Account` CTA), empty wishlists, and saved piece grids—protecting `"Clear Wishlist"` behind a `ConfirmationModal`.

---

### Group D — Atelier / Creative Studio Components

#### 11. `SellersPage` (`src/pages/SellersPage.jsx`), `SellerCard` (`src/components/ui/SellerCard.jsx`) & `SellerDetailPage` (`src/pages/SellerDetailPage.jsx`)
- **What they are:** Atelier directory grid, studio summary cards, and full workshop profile pages (`/sellers` and `/seller/:id`).
- **How they work internally:** Filter `products` by `p.sellerId === seller.id`, resolve `featuredProductMatch` matching `seller.featuredPiece` to link directly to `/product/:id`, and render direct `tel:` and URL-encoded `mailto:` actions (`encodeURIComponent(seller.name)`).

---

### Group E — Layout, Feedback, Navigation & Review Components

#### 12. `Layout` (`src/components/layout/Layout.jsx`)
- Frame component composing `Skip to main content` accessibility link, `ScrollToTop`, `Navbar`, `<main>{children}</main>`, `CustomerReviewSection`, `Footer`, `ToastContainer`, and `AuthPromptModal`.

#### 13. `Navbar` (`src/components/layout/Navbar.jsx`)
- Sticky top bar hosting category dropdown (`Spaces`), collapsible search bar (`Escape` dismiss + `/products?search=...` submit via `useNavigate`), account button (`AccountModal` toggle + initials avatar badge), wishlist counter badge, and cart total-quantity (`D-04`) badge.

#### 14. `CustomerReviewSection` (`src/components/home/CustomerReviewSection.jsx`)
- Mounted globally above `<Footer />`. Renders `[...customerReviews, ...customerReviews]` inside `.animate-marquee-ltr` (`@keyframes marquee-ltr` in `index.css`), dynamically derives initials via `getInitials()`, provides Play/Pause and matrix-aware Prev/Next buttons reading `window.getComputedStyle(track).transform` via `DOMMatrixReadOnly` (`m41`) to calculate `maxSafeScroll` without leaving blank horizontal gaps.

#### 15. `ConfirmationModal` (`src/components/common/ConfirmationModal.jsx`)
- Reusable `role="alertdialog"` portal modal moving focus to its Cancel button on open, closing on `Escape`, and guarding destructive Cart removals, Cart clear, Wishlist clear, and Account deletion.

#### 16. `NotificationProvider` (`src/context/NotificationContext.jsx`) & `ToastContainer` (`src/components/common/ToastContainer.jsx`)
- Queues up to 3 concurrent status/warning/success toasts (`aria-live="polite"`), tracking `setTimeout` handles in `timersRef = useRef(new Map())` so early dismissal, queue eviction, or unmount clears active timers cleanly.

#### 17. `Footer`, `ScrollToTop`, `HomePage`, & `NotFoundPage`
- `Footer` displays 4 informational navigation columns (Categories, Partner Ateliers, Craft ethos, bottom links). `ScrollToTop` runs `window.scrollTo(0, 0)` safely on route pathname changes. `HomePage` highlights Hero, 5 room cards, 4 featured centerpieces, EKEN Brand Spotlight (`atelier-taru`), and manifesto cards. `NotFoundPage` recovers cleanly from unmatched routes (`*`).

---

## 4. How Components Communicate

### Communication Patterns Used
1. **Parent-to-Child via Props:** `ProductsPage` -> `<ProductCard product={p} />`; `CartPage` -> `<ConfirmationModal isOpen={...} onConfirm={...} />`.
2. **Child-to-Parent via Callback Props:** `ConfirmationModal` calls `onClose()` or `onConfirm()` passed down by `CartPage`, `WishlistPage`, or `AccountModal`.
3. **Cross-Tree Global Contexts + Custom Hooks:** Distant components share live state cleanly without prop drilling.
4. **URL State as Source of Truth:** `ProductsPage`, `CategoryPage`, and `Navbar` read/write URL query params (`useSearchParams`, `useNavigate`) so navigation preserves discovery state.

### End-to-End Component Interaction Diagram ("Add to Cart" & "Sign Out")

```
  User clicks "Quick Add" in ProductCard
         │
         ▼
  ProductCard ──► useAuth().requireAuth(callback)
                      │
          ┌───────────┴───────────┐
   (if guest)              (if logged in: user.id = "user-aditya-sharma")
          │                       │
          ▼                       ▼
  AuthContext sets          callback calls useCart().addItem(product, 1)
  isAuthPromptOpen = true         │
          │                       ▼
          ▼                 CartContext calls validateCartQuantityAddition()
  AuthPromptModal opens     (checks quantityLimits.js: max 5 / 10 / 15)
  (Portal on body)                │
          │                       ├─► updates Cart state + localStorage via userStorage.setValue()
          ▼                       └─► returns { success: true / false }
  User signs in via               │
  AccountModal                    ▼
          │                 ProductCard calls useNotification().showNotification()
          ▼                       │
  AuthContext updates `user`      ├──► ToastContainer displays green/amber alert
          │                       └──► Navbar re-renders cart badge via useCart().totalItems
          ▼
  CartProvider & WishlistProvider useEffect([activeUserId])
  automatically hydrate saved items for that user!
```
