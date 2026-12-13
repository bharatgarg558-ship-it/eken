# EKEN V3 — Complete Feature-by-Feature Workflow Guide

Every major feature in `d:\eken-v3` traced from user click to internal code execution, storage, and failure modes.

---

## 1. User Registration (`Sign Up`)
1. **Purpose:** Allows a new patron to create a persistent account in this browser so their cart and wishlist stay isolated.
2. **User Interaction:** Opens Account icon in `Navbar` (or clicks "Create Account" on `AuthPromptModal`), selects `Sign Up`, enters Full Name, Email, Password (`>= 8` chars), Confirm Password, and submits.
3. **Internal Working:** `AccountModal.handleSignUpSubmit` verifies matching passwords & length client-side, then invokes `AuthContext.signUp(name, email, password)`. After validating email and password (`authCrypto.js`), checking uniqueness in `eken_accounts_registry`, hashing via SHA-256, and assigning `user-<timestamp>-<uuid>`, `AuthContext` updates `user`, saves the updated registry, writes `eken_auth_session` to `localStorage`, and clears password inputs.
4. **Components Involved:** `Navbar`, `AuthPromptModal`, `AccountModal`, `AuthContext`.
5. **Methods Used:** `handleSignUpSubmit`, `signUp`, `validateEmail`, `validatePassword`, `hashPassword`, `crypto.randomUUID()`.
6. **Data Flow:** Form inputs -> `AccountModal` validation -> `AuthContext.signUp` -> Web Crypto SHA-256 -> `localStorage` (`eken_accounts_registry` & `eken_auth_session`) -> `user` state -> `Navbar` displays initials avatar + `CartProvider`/`WishlistProvider` bind to new `user.id`.
7. **Storage:** `localStorage['eken_accounts_registry']` & `localStorage['eken_auth_session']`.
8. **What If We Didn't Use It?** Only the 2 hard-seeded accounts (`aditya@example.com`, `patron@example.com`) could ever use carts or wishlists.
9. **Alternatives:** OAuth (Google Sign-In), Email Magic Links, or Backend `POST /api/auth/register` storing hashed rows in PostgreSQL.
10. **Practical Example:** Registering `"Audit QA User"` (`audit.qa@example.com`) generates ID `"user-17...-...8"` and stores `{ id, fullName, email, passwordHash, verified: true }` without saving plaintext password anywhere.

---

## 2. User Login (`Sign In`) & Guest Gating
1. **Purpose:** Authenticates existing patrons and blocks anonymous visitors from creating orphaned cart/wishlist state.
2. **User Interaction:** Enters email, password, and optional "Remember me" checkbox on the `Sign In` tab—or gets prompted by clicking Quick Add / Add to Cart / Wishlist heart while logged out.
3. **Internal Working:** `requireAuth()` opens `AuthPromptModal` for guests. Inside `AccountModal`, `handleSignInSubmit` calls `signIn(email, password, rememberMe)`, hashes the input password with SHA-256, compares hashes against `eken_accounts_registry`, sets `user`, writes session to `localStorage` (if remembered) or `sessionStorage` (if unchecked), and clears `signInPassword` regardless of success or failure. Invalid credentials return the generic error `'Invalid email or password. Please try again.'` to prevent account enumeration.
4. **Components Involved:** `AuthContext`, `AuthPromptModal`, `AccountModal`, `ProductCard`, `ProductDetailPage`, `WishlistPage`.
5. **Methods Used:** `requireAuth`, `signIn`, `hashPassword`, `readSessionFromBrowser`, `setSignInPassword('')`.
6. **Data Flow:** Click gated control -> `requireAuth` -> modal sign-in -> hash comparison -> `user` state update -> `CartContext` & `WishlistContext` hydrate keys for `getId(user)`.
7. **Storage:** `localStorage['eken_auth_session']` or `sessionStorage['eken_auth_session']`.
8. **What If We Didn't Use It?** Different users on a shared laptop would overwrite one global cart or expose previous shoppers' items.
9. **Alternatives:** JWT HTTP-only session cookies issued by a backend Express/Node server.
10. **Practical Example:** Entering `"WrongPass999!"` clears `#signin-password` to `""` and shows the generic message without revealing whether `"aditya@example.com"` is registered.

---

## 3. Password Recovery Simulator & Permanent Account Deletion
1. **Purpose:** Lets users recover access without typing plaintext defaults, and permanently delete custom/patron accounts + associated storage.
2. **User Interaction:**
   - **Recovery:** Click `"Forgot your password?"` -> enter email -> `"SEND RESET LINK"` -> click `"Open Password Reset Form"` -> enter matching new passwords (`>= 8` chars) -> `"UPDATE PASSWORD"`.
   - **Deletion:** Click `"Remove Account Permanently"` in profile view -> confirm `"Yes, Remove Account"` in `ConfirmationModal`.
3. **Internal Working:** `requestPasswordReset` generates a UUID token per email inside `pendingResetTokens` and always returns a non-enumerating generic notice. `resetPassword(email, newPassword, resetToken)` requires `resetToken === pendingResetTokens[normalizedEmail]` before hashing and replacing `passwordHash`, then deletes the token. `deleteAccount()` removes the user from `eken_accounts_registry`, calls `clearUserStorage(deletingUserId)` (`removeValue` for `cart` & `wishlist`), clears browser session, and resets `user` to `null`.
4. **Components Involved:** `AccountModal`, `ConfirmationModal`, `AuthContext`, `NotificationContext`.
5. **Methods Used:** `requestPasswordReset`, `resetPassword`, `deleteAccount`, `clearUserStorage`.
6. **Data Flow:** Email -> token issued in `AuthContext` -> token passed back cleanly inside `AccountModal` -> verified -> hash updated / account purged.
7. **Storage:** Modifies `eken_accounts_registry` and deletes `eken_kv_v1::<host>::<user.id>::cart|wishlist` on deletion.
8. **What If We Didn't Use It?** A typo'd password or forgotten test password would lock out a local account until clearing browser DevTools storage.
9. **Alternatives:** Real transactional email API (Resend, SendGrid, AWS SES) dispatching expiring cryptographic links from a backend server.
10. **Practical Example:** Deleting `"audit.qa@example.com"` prompts `ConfirmationModal` (`role="alertdialog"`) so misclicks don't permanently destroy saved collections.

---

## 4. Sign Out & Session Switching Isolation
1. **Purpose:** Ends the active session cleanly without erasing saved user collections.
2. **User Interaction:** Click `"SIGN OUT"` inside `AccountModal`.
3. **Internal Working:** `AuthContext.signOut()` removes `eken_auth_session` from both `localStorage` and `sessionStorage`, sets `user = null`, and `AccountModal` clears `signInEmail`, `signInPassword`, and `showSignInPassword`. When `activeUserId` becomes `null`, `CartContext` and `WishlistContext` immediately derive empty `[]` arrays in React memory **without** calling `clearUserStorage`. Logging in again restores `eken_kv_v1::<host>::<user.id>::cart|wishlist`.
4. **Components Involved:** `AccountModal`, `AuthContext`, `CartContext`, `WishlistContext`, `Navbar`.
5. **Methods Used:** `signOut`, `clearBrowserSession`, `getId(user)`, `getValue`.
6. **Data Flow:** `signOut()` -> `user = null` -> `CartContext` & `WishlistContext` derive `[]` -> `Navbar` badges disappear.
7. **Storage:** Deletes `eken_auth_session`; preserves `eken_kv_v1::...::cart|wishlist`.
8. **What If We Didn't Use It?** Either previous users' items would linger for the next person (privacy leak) or logging out would destroy a patron's curated bag.
9. **Alternatives:** Server-side Redis session revocation paired with database-stored `carts` tables.
10. **Practical Example:** Aditya signs out (`Narmada Sideboard` vanishes from `/cart`), Meera signs in (sees empty cart), Aditya signs back in (`Narmada Sideboard` returns with exact quantity).

---

## 5. Product Listing, Search & Multi-Faceted Filtering (`ProductsPage` & `Navbar`)
1. **Purpose:** Enables discovery across 40 furniture creations using keyword queries, spaces, studios, attributes (`tags`), and availability.
2. **User Interaction:** Types in `Navbar` collapsible search (`Enter` navigates to `/products?search=...`, `Escape` closes) or uses desktop/mobile filter controls on `/products`.
3. **Internal Working:** `ProductsPage` reads `search`, `category`, `seller`, `tag`, `inStock`, and `sort` via `useSearchParams()`. `filteredProducts` (`useMemo`) checks `searchParam` across title, description, `id`, `furnitureType`, `roomType`, `materials`, `tags`, and seller `name`/`location`. `updateFilter(key, value)` synchronizes every click directly into the URL query string.
4. **Components Involved:** `Navbar`, `ProductsPage`, `ProductCard`.
5. **Methods Used:** `useSearchParams`, `updateFilter`, `clearAllFilters`, `availableTags` frequency map, `filteredProducts`.
6. **Data Flow:** `Navbar` search or sidebar checkbox -> `setSearchParams` -> URL updates -> `ProductsPage` re-filters `products.js` -> renders `<ProductCard />` grid.
7. **Storage:** Stored transparently in the URL query string (`window.location.search`), NOT temporary component state.
8. **What If We Didn't Use It?** Users couldn't narrow 40 pieces by timber material or studio, and sharing a filtered URL would lose all selections.
9. **Alternatives:** Backend SQL `WHERE` / Elasticsearch queries with pagination (`GET /api/products?category=dining&page=1`).
10. **Practical Example:** Navigating to `/products?category=dining&tag=Teak%20Wood` filters specifically to dining creations tagged with `Teak Wood`.

---

## 6. Persistent Sorting Across Product Navigation
1. **Purpose:** Fixes the common bug where opening a product detail page and clicking Browser Back resets the selected sort dropdown.
2. **User Interaction:** Selects `"Price: Low to High"` (`price-asc`) in `#desktop-sort-select` (`ProductsPage`) or `#sort-select` (`CategoryPage`), opens a piece, and presses Browser Back.
3. **Internal Working:** `sortBy` is derived from `searchParams.get('sort')` validated against `VALID_SORT_VALUES` and sorted immutably via `sortProducts(list, sortBy)` (`src/utils/sortProducts.js`). Because the browser history stack retains `/products?...&sort=price-asc`, clicking Back remounts `ProductsPage` with `sortBy === 'price-asc'` immediately.
4. **Components Involved:** `ProductsPage`, `CategoryPage`, `sortProducts.js`.
5. **Methods Used:** `useSearchParams`, `sortProducts`, `VALID_SORT_VALUES.has`.
6. **Data Flow:** `<select onChange>` -> `setSearchParams` updates URL history -> `sortProducts([...items], sortBy)` returns sorted array.
7. **Storage:** Browser History URL query parameter (`?sort=...`).
8. **What If We Didn't Use It?** Keeping `useState('featured')` locally resets back to `'featured'` every time `ProductsPage` unmounts on navigation to `/product/:id`.
9. **Alternatives:** Redux/Context store persistence or `sessionStorage` scroll-and-sort snapshots.
10. **Practical Example:** Selecting `price-desc` on `/category/dining` updates URL to `/category/dining?sort=price-desc`, surviving round-trips to `/product/prod-03`.

---

## 7. Product Categorization, Tagging & Product Detail Inquiry
1. **Purpose:** Organizes pieces by room spaces (`categories.js`), furniture taxonomy (`furnitureType`, `tags`), dimensions, gallery views, and studio inquiry links.
2. **User Interaction:** Clicks room cards (`CategoryPage`), clicks tag badges on `ProductDetailPage` to explore `/products?tag=...`, switches thumbnail photos, or clicks the atelier `mailto:` link.
3. **Internal Working:** `ProductDetailPage` matches `:id` from `useParams()`, joins `seller` and `category`, displays `<a href="mailto:${seller.email}?subject=...">` with `handleEmailRevealAndCopy` copying the email to `navigator.clipboard` and dispatching a `NotificationContext` toast. Unknown `:id` renders an inline `"Piece Not Found"` view cleanly.
4. **Components Involved:** `CategoryPage`, `ProductDetailPage`, `ImageWithFallback`, `ProductCard`.
5. **Methods Used:** `useParams`, `handleEmailRevealAndCopy`, `navigator.clipboard.writeText`, `encodeURIComponent`.
6. **Data Flow:** URL `:id` -> `products.find` -> joins `sellers.find` & `categories.find` -> renders gallery + inquiry controls.
7. **Storage:** Static read-only domain modules (`products.js`, `sellers.js`, `categories.js`).
8. **What If We Didn't Use It?** Patrons couldn't tell who crafted a furniture piece, how big it is (`width x height x depth cm`), or email the workshop directly.
9. **Alternatives:** On-site contact forms backed by REST email APIs instead of `mailto:` protocol links.
10. **Practical Example:** Viewing `prod-01` (`Eken Narmada Sideboard`) constructs `mailto:curator@taruatelier.in?subject=Inquiry regarding Eken%20Narmada%20Sideboard (prod-01)`.

---

## 8. Shopping Cart, Quantity Restrictions (5 / 10 / 15) & Confirmations
1. **Purpose:** Lets authenticated patrons stage multi-atelier orders, enforce craftsman production quantity limits, inspect studio contacts per item, and calculate exact minor-unit totals without accidental deletions.
2. **User Interaction:** Adds units from `ProductCard` / `ProductDetailPage` / `WishlistPage`, adjusts 44x44px `+` / `-` buttons on `/cart`, confirms removals in modal dialogs, or clicks studio `mailto:` / `tel:` / profile links.
3. **Internal Working:**
   - All caps live in one central configuration: [quantityLimits.js](file:///d:/eken-v3/src/utils/quantityLimits.js) (`LARGE_FURNITURE: 5`, `LOUNGE_AND_ACCENT_CHAIRS: 10`, `DINING_CHAIRS_AND_STOOLS: 15`), verified on `addItem`, `updateQuantity`, and storage hydration (`sanitizeStoredCart`).
   - Trying to exceed the cap stops at `maxQty`, sets `aria-disabled`, shows inline `role="alert"` banners (`ProductDetailPage` / `CartPage`), and dispatches warning toasts.
   - Decreasing quantity below `1`, clicking Trash, or clicking `Clear All Items` opens `ConfirmationModal` (`role="alertdialog"`) before mutating cart state.
   - All prices use integer minor units (`paise`) formatted via `Intl.NumberFormat('en-IN')` in [formatPrice.js](file:///d:/eken-v3/src/utils/formatPrice.js).
4. **Components Involved:** `CartContext`, `CartPage`, `ProductDetailPage`, `WishlistPage`, `ConfirmationModal`, `ToastContainer`.
5. **Methods Used:** `addItem`, `updateQuantity`, `removeItem`, `clearCart`, `getQuantityRule`, `validateCartQuantityAddition`, `validateCartQuantityUpdate`, `formatPrice`, `calculateSubtotal`, `calculateTotal`.
6. **Data Flow:** UI click -> `CartContext` validation (`quantityLimits.js`) -> `setCartState` + `userStorage.setValue(userId, 'cart', nextItems)` -> `Navbar` badge + `CartPage` minor-unit summary re-render.
7. **Storage:** `localStorage['eken_kv_v1::<host>::<user.id>::cart']`.
8. **What If We Didn't Use It?** Floating-point math (`0.1 + 0.2`) could corrupt totals, users could order `999` hand-carved dining sets, and misclicks would silently vanish items.
9. **Alternatives:** Backend inventory locking + Stripe/Razorpay Checkout sessions.
10. **Practical Example:** Adding `Eken Narmada Sideboard` (cap `5`) up to `5` units disables further increments and notifies `"Maximum limit reached (5 units)"`, whereas `prod-05` lounge chairs allow `10` and `prod-17` dining chairs allow `15`.

---

## 9. Wishlist Management
1. **Purpose:** Separates long-term interior curation ("Saved Creations") from active cart quantities.
2. **User Interaction:** Toggles Heart icon on cards or PDP, visits `/wishlist` to move pieces into cart or remove/clear items.
3. **Internal Working:** `WishlistContext` deduplicates saved `product.id` items, validates stored snapshots against `products.js` on login/reload (`sanitizeStoredWishlist`), moves items atomically into `CartContext` only if `addItem(product, 1)` succeeds (preventing silent wishlist loss when a cart quantity limit is already full), and opens `ConfirmationModal` before `clearWishlist()`.
4. **Components & Methods:** `WishlistContext`, `WishlistPage`, `toggleWishlist`, `isInWishlist`, `handleMoveToCart`, `handleConfirmClearWishlist`.
5. **Storage:** `localStorage['eken_kv_v1::<host>::<user.id>::wishlist']`.
6. **What If We Didn't Use It?** Patrons comparing alternatives would clutter their cart totals and studio inquiries.

---

## 10. Customer Review Marquee & Slider Controls
1. **Purpose:** Highlights authentic patron testimonials above the footer without fake stock human headshots or visual slider glitches.
2. **User Interaction:** Watches auto-scrolling review strip hover-pause, or clicks **Pause/Play**, **Scroll reviews backward**, and **Scroll reviews forward**.
3. **Internal Working:** Renders `[...customerReviews, ...customerReviews]` inside CSS `.animate-marquee-ltr` (`translateX(-50%)` -> `0%` over `45s`). `handleScroll(direction)` reads the current computed transform matrix (`new DOMMatrixReadOnly(styleTransform).m41`) so manual Prev/Next button wrapping computes `maxSafeScroll` accurately without leaving empty white space or overlapping edge masks.
4. **Components & Data:** `CustomerReviewSection.jsx`, `reviews.js`, `index.css`, `authCrypto.getInitials`.
5. **What If We Didn't Use It?** Plain horizontal scroll breaks at either edge during an active CSS keyframe animation, exposing blank gaps.

---

## 11. Safe Navigation (`ScrollToTop`) & 404 Handling
1. **Purpose:** Prevents router crashes and broken URLs when users type invalid paths or switch pages mid-scroll.
2. **User Interaction:** Navigates between pages or opens invalid routes (`/product/prod-999`, `/category/bad`, `/seller/bad`, `/unknown`).
3. **Internal Working:** `<ScrollToTop />` calls `window.scrollTo(0, 0)` on `pathname` change (avoiding React Router `<ScrollRestoration />` which crashes inside `<BrowserRouter>`). Entity detail pages render bespoke editorial recovery views, while unmatched URLs hit `<Route path="*" element={<NotFoundPage />} />`.
4. **Components:** `ScrollToTop.jsx`, `ProductDetailPage.jsx`, `CategoryPage.jsx`, `SellerDetailPage.jsx`, `NotFoundPage.jsx`.
