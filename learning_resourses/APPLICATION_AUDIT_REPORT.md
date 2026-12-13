# EKEN V3 — Comprehensive Application Audit Report

**Audit Target:** `d:\eken-v3` (React 18 + Vite 5 + Tailwind CSS 3 Frontend Marketplace SPA)  
**Audit Scope:** Full-stack architecture inspection, security & data-isolation validation, void/redundant component analysis, UI/UX & responsive audit, performance/asset bloat audit, runtime end-to-end Playwright verification, and prioritized defect register.

---

## 1. Overall Application Assessment

EKEN V3 is a purely client-side React Single-Page Application (SPA) representing an artisanal Indian timber furniture and curated craft marketplace featuring 40 catalog pieces (`prod-01` through `prod-40`), 5 master ateliers (`atelier-taru`, `veedhi-woodcraft`, `shilp-bengal`, `deccan-joinery`, `sahyadri-design`), 5 spatial categories (`living-room`, `dining`, `bedroom`, `workspace`, `decor`), and 9 editorial customer reviews (`rev-01` through `rev-09`).

Following remediation of all issues discovered during this audit, core storefront journeys (catalog discovery with URL-persisted filtering/sorting, user-scoped authentication, per-user cart/wishlist storage, category-aware quantity caps, atelier attribution & email inquiries, review carousel controls, and 404 handling) execute cleanly with zero runtime console errors and zero ESLint/build errors.

However, because **no server backend or database exists**, authentication, password recovery, order history, and user storage remain architectural browser simulations (`localStorage` / `sessionStorage`). The application is production-capable **only as a static showcase/prototype SPA**; real e-commerce transactions, multi-device sessions, server-enforced authorization, and real email password recovery require a backend API and persistent database.

---

## 2. Architecture Overview

| Layer | Actual Implementation |
|---|---|
| **Framework & Bundler** | React `18.3.1`, Vite `5.4.10` (built with `5.4.21`), React Router DOM `6.30.6` (`BrowserRouter`) |
| **Styling & Icons** | Tailwind CSS `3.4.19`, custom CSS design tokens & marquee keyframes (`src/index.css`), Google Fonts (`Playfair Display`, `Plus Jakarta Sans`), Lucide React `0.460.0` |
| **State Management** | React Context API: `AuthContext` -> `NotificationContext` -> `CartContext` & `WishlistContext` |
| **Persistence** | Browser `localStorage` & `sessionStorage` via `userStorage.js` (`eken_kv_v1::<host>::<user.id>::cart\|wishlist`, `eken_accounts_registry`, `eken_auth_session`, `eken_customer_orders`) |
| **Authentication & Crypto** | Native `window.crypto.subtle` SHA-256 hashing (`authCrypto.js`, no salt), client registry seeded with 2 default patron accounts |
| **Backend / API** | **None.** Static JS data modules (`src/data/products.js`, `sellers.js`, `categories.js`, `reviews.js`, `orders.js`) |
| **Locked Storefront Constraints** | Checkout/payment intentionally omitted (`D-03`); `SHIPPING_MINOR_UNITS = 0`, `TAX_RATE = 0` (`D-02`); Cart badge sums total item quantities (`D-04`); Integer minor units (`₹50,000` -> `5000000`) |

---

## 3. Functional Audit Summary

| Functional Area | Status | Notes & Evidence |
|---|---|---|
| **Authentication (Sign In / Sign Up / Sign Out)** | Functional (Client-Only) | Native SHA-256 hashing, generic non-revealing sign-in error, dual `userId` + `email` session check on hydration, confirmation before `deleteAccount`, password fields cleared on sign-in failure/success, modal close, and sign-out. |
| **Password Recovery (Forgot / Reset)** | Simulated (Client-Only) | Generates an in-memory `crypto.randomUUID()` reset token per normalized email via `pendingResetTokens` in `AuthContext` and enforces token matching in `resetPassword`. Uses an in-modal link simulator because no email service exists. |
| **Product Catalog & Discovery** | Fully Functional | 40 products, 5 categories, 5 ateliers, search query/category/seller/tag/in-stock filtering, 5 sort modes (`featured`, `popularity`, `price-asc`, `price-desc`, `name`). State persists via URL query parameters (`useSearchParams`) across product navigation and browser Back. |
| **Shopping Cart** | Fully Functional | Auth-gated (`requireAuth`), isolated by canonical `user.id`, strict catalog validation on storage hydration (purges tampered IDs & restores authoritative catalog prices), category-aware quantity caps (5 / 10 / 15), 44x44px touch controls, removal & clear confirmation dialogs, atelier contact cards per item. |
| **Wishlist** | Fully Functional | Auth-gated, isolated by canonical `user.id`, strict catalog validation on storage hydration, persistent across logout/login cycles, includes `ConfirmationModal` before clearing all saved items. |
| **Creative Studio Profiles & Inquiry** | Fully Functional | All 5 ateliers linked from product cards, product detail pages, cart items, navbar/seller views. `mailto:` links include prefilled inquiry subjects (`encodeURIComponent`). Missing email handled cleanly via conditional rendering. |
| **Customer Review Marquee & Controls** | Fully Functional | 9 reviews above footer, dynamically generated initials (no stock portrait photos), continuous `marquee-ltr` keyframe loop, play/pause toggle, Prev/Next buttons reading live `DOMMatrixReadOnly` transform offset to wrap without blank space or translucent edge overlays. |
| **Checkout & Live Order Placement** | Intentionally Excluded / Architectural Gap | Checkout button omitted by storefront spec (`D-03`). Order history (`orders.js`) displays seeded historical records in `AccountModal` rather than live newly placed orders. |

---

## 4. Void, Redundant, and Incorrect Components

### 4.1 Void / Non-Actionable & Architectural Placeholders
- **Newsletter Form (`src/components/layout/Footer.jsx`):** Uses client state to display an inline `"Thank you for joining the EKEN Journal"` confirmation upon submit, with no mailing list API endpoint or storage persistence. Retain as UI editorial element, or wire to an ESP webhook if deployed with a backend.
- **Simulated Password Reset Link (`src/components/auth/AccountModal.jsx` & `src/context/AuthContext.jsx`):** Explicitly labeled `"Reset Link Simulator"` in the UI because no SMTP/transactional email server exists.
- **Historical Orders View (`src/data/orders.js` & `AccountModal.jsx`):** Reads static seeded orders (plus any stored `eken_customer_orders`); newly created users always see `"No orders yet."` until checkout is introduced.

### 4.2 Redundant Code & Dead Assets Identified
- **Removed:** `src/hooks/useLocalStorage.js` had zero imports anywhere in `src/` after storage was standardized on `src/utils/userStorage.js` and was removed cleanly during remediation.
- **Retained (Flagged for Repository Owner Decision):**
  - **Unused Public Assets:** `140` unreferenced image files (`92.42 MB` total) remain in `public/assets/`, notably `66` files in `public/assets/images/` (`82.11 MB`), `68` files in `public/assets/real/gemini/` (`7.09 MB`), and `6` miscellaneous files across `public/assets/real/`, `public/assets/real/studio core images/`, and `public/assets/real/gemini2/best hero 35.jpg`. Only `86` unique `/assets/` paths are referenced by `src/`.
  - **Oversized Spotlight Asset:** `/assets/real/eken-brand-spotlight.png` is `54.92 MB` uncompressed on disk and copied verbatim into `dist/` during `vite build`. (19 referenced assets exceed `1.5 MB`.) Retained intentionally to preserve original asset quality per project constraints.
  - **Legacy Scripts (`scripts/`):** `12` of `13` files in `scripts/` (`create-inspector.cjs`, `create-matcher.cjs`, `create-remaining.cjs`, `dump-all-products.cjs`, `extract.cjs`, `format-products.cjs`, `generate-products.cjs`, `inspect-matching.cjs`, `parse-products.cjs`, `print-all-prompts.cjs`, `products_dump.json`, `prompt_alignment.md`) were one-off catalog construction utilities; only `scripts/verify-all.cjs` is executed by `npm run test`.

### 4.3 Incorrect Implementations Fixed During Remediation
1. **Plaintext Password Retention Across Sign Out (`AccountModal.jsx`):** Failed sign-in attempts and post-logout transitions left the previous user's typed password sitting in `#signin-password`. Fixed by clearing password fields immediately on sign-in submit, sign-out, and modal close.
2. **Permissive Cart & Wishlist Hydration Fallback (`CartContext.jsx`, `WishlistContext.jsx`):** `sanitizeStoredCart` and `sanitizeStoredWishlist` fell back to `|| entry.product`, allowing invalid product IDs (e.g. `prod-999-fake`) or forged `localStorage` prices to render in the cart/wishlist UI. Fixed by rejecting entries missing from authoritative `products` and re-persisting sanitized arrays.
3. **Un-validated Password Reset Method (`AuthContext.jsx`):** `resetPassword(email, newPassword)` lacked token verification. Added in-memory `pendingResetTokens` validation before allowing password hash replacement.
4. **Session Hydration Email Mismatch (`AuthContext.jsx`):** Session hydration matched only `session.userId`. Now enforces both `u.id === session.userId` and case-insensitive `session.email` match.
5. **Seller Flagship Ownership Mismatch (`sellers.js` vs `products.js`):** All 5 `featuredPiece` titles in `sellers.js` referenced products owned by other ateliers. Reassigned each atelier's `featuredPiece` to an actual flagship product with matching `sellerId`, and linked the flagship label directly to `/product/:id` in `SellerDetailPage.jsx`.
6. **Duplicate Seed Order ID (`orders.js`):** Both Aditya and Meera shared `'EKEN-8924'`. Assigned `'EKEN-8931'` (`Bandra West, Mumbai`) to Meera's seed order.
7. **Broken Search Placeholder (`Navbar.jsx`):** Search placeholder suggested `"sal tables"`, which returned 0 results. Replaced with `"Search teak dining tables, chairs, credenzas, ateliers..."` and added `Escape` dismissal.
8. **Timer Leak Risk (`NotificationContext.jsx`):** Toast `setTimeout` handles were un-tracked on manual dismissal, eviction, or unmount. Tracked timers in `timersRef` (`Map`) and cleared cleanly.
9. **Double Notice Banners on Capped Add (`ProductDetailPage.jsx`):** Adding a quantity that triggered `capped: true` rendered both a green `"Added"` notice and an amber limit warning simultaneously. Fixed conditional display and added a direct `"View Cart"` link on capped warnings.
10. **Destructive Action UX (`WishlistPage.jsx`, `SellerDetailPage.jsx`, `SellerCard.jsx`):** Added `ConfirmationModal` before clearing the wishlist, fixed mobile alignment (`sm:text-right`) on `SellerDetailPage.jsx`, and URL-encoded `seller.name` in `SellerCard.jsx` `mailto:` links.

---

## 5. Security Concerns

1. **Client-Side-Only Auth & Unsalted SHA-256 (Architectural — P2 / Expected for No-Backend SPA):** `DEFAULT_SEED_USERS` (`AuthContext.jsx`) embeds demo user SHA-256 hashes and commented credentials in frontend source (`public` bundle). Password hashes lack per-user random salts/KDF (PBKDF2/Argon2), and password reset verification uses a client-side simulator rather than server-dispatched email tokens. **Mitigation:** Move authentication, salted password hashing (`Argon2id`/`bcrypt`), signed HTTP-only cookies/JWTs, and email token dispatch to a backend API before real-user launch.
2. **Client-Side `localStorage` Persistence Exposure (Architectural):** Since `eken_accounts_registry` and `eken_kv_v1::...` reside in browser Web Storage, local scripts/XSS or same-machine browser inspection could read registry entries. `src/` contains zero `dangerouslySetInnerHTML`, zero `eval()`, and React JSX escaping is intact across all rendered fields.

---

## 6. UI/UX & Responsive Findings

- **Desktop (`1440x900`) & Mobile (`375x812`) Viewport Audit:** `document.documentElement.scrollWidth - window.innerWidth` measured `-17px` (zero horizontal overflow) across Home, Atelier Detail (`atelier-taru`), and Cart viewports at runtime.
- **Interactive Controls & Touch Targets:** Cart quantity buttons maintain accessible 44x44px hit areas (`min-w-[44px] min-h-[44px]`), keyboard focus outlines (`#58150E` / `#1E140E`), and `aria-disabled` hints while still allowing click/tap feedback when quantity reaches the cap.
- **Minor A11y Note (P3):** Error banners inside `AccountModal.jsx` use styling (`bg-red-50 border-red-200`) without explicit `role="alert"` / `aria-live="polite"` attributes (unlike toast notifications or ProductDetail notices).

---

## 7. Performance Concerns

1. **Static Public Asset Payload (`147+ MB` Total):**
   - `public/assets/real/eken-brand-spotlight.png` (`54.92 MB`) and 18 other large PNG assets >`1.5 MB` inflate initial load and CDN bandwidth.
   - `140` unreferenced legacy images (`92.42 MB`) are copied verbatim by Vite from `public/` into `dist/`.
   - **Recommendation:** Archive or remove unreferenced legacy asset directories (`public/assets/images/`, `public/assets/real/gemini/`) and transcode oversized PNGs to responsive `WebP`/`AVIF` (`<= 300 KB`) when asset pipeline edits are permitted.
2. **JavaScript Bundle Size (Healthy):** Production bundle (`npm run build`) compiles 1,618 modules cleanly into `dist/assets/index-*.js` (`357.36 kB` raw / `95.65 kB` gzip) and CSS (`39.79 kB` raw / `7.64 kB` gzip). Route-level code splitting (`React.lazy`) could be added later if the catalog or dependencies grow.

---

## 8. Prioritized Defect & Audit Register

| ID | Feature / Component | Location | Description & Root Cause | Priority | Status |
|---|---|---|---|---|---|
| **AUD-01** | Password Field Leakage on Sign Out / Failed Sign In | `src/components/auth/AccountModal.jsx` | `signInPassword` state persisted across failed logins and sign-out cycles, exposing typed credentials in DOM inputs. | **P0** | **Resolved & Verified** |
| **AUD-02** | Cross-Validation Gap in Cart/Wishlist Hydration | `src/context/CartContext.jsx`, `src/context/WishlistContext.jsx` | Storage sanitizer fell back to `|| entry.product`, permitting forged prices and nonexistent `prod-*` IDs from tampered storage. | **P1** | **Resolved & Verified** |
| **AUD-03** | Reset Password Without Token + Partial Session Match | `src/context/AuthContext.jsx`, `src/components/auth/AccountModal.jsx` | `resetPassword` lacked token enforcement and session hydration skipped email cross-checking. | **P1** | **Resolved & Verified** |
| **AUD-04** | Wrong Atelier Flagship Ownership & Duplicate Order ID | `src/data/sellers.js`, `src/data/orders.js`, `src/pages/SellerDetailPage.jsx` | Every seller's `featuredPiece` pointed to a different atelier's product; two patrons shared order ID `EKEN-8924`. | **P1** | **Resolved & Verified** |
| **AUD-05** | Broken Search Placeholder, Slider Matrix Wrap, & UX Polish | `Navbar.jsx`, `CustomerReviewSection.jsx`, `ProductDetailPage.jsx`, `WishlistPage.jsx`, `SellerCard.jsx` | Placeholder `"sal tables"` matched 0 items; slider Prev/Next wrap needed live CSS matrix awareness; double banners on capped add; missing clear-wishlist confirm dialog. | **P2** | **Resolved & Verified** |
| **AUD-06** | Un-tracked Toast Timeouts & Unused `useLocalStorage` Hook | `src/context/NotificationContext.jsx`, `src/hooks/useLocalStorage.js` | Manual toast dismissal left active timeouts running; dead hook remained in `src/hooks/`. | **P3** | **Resolved & Verified** |
| **AUD-07** | Client-Only Auth / Seeded Hashes / Simulated Reset / Newsletter | `src/context/AuthContext.jsx`, `src/components/layout/Footer.jsx` | No backend API/database; hashes use unsalted SHA-256 and newsletter/orders/reset use client-side storage/simulation. | **P2 (Arch.)** | **Documented (Out of Scope Without Backend)** |
| **AUD-08** | Large & Unreferenced Public Image Assets (`92.42 MB` dead + `54.92 MB` PNG) | `public/assets/`, `scripts/` | 140 unreferenced image files, 54.92 MB spotlight PNG, and 12 legacy one-off helper scripts remain in repo. | **P3** | **Documented (Retained Per Asset Preservation Rule)** |
| **AUD-09** | Missing `role="alert"` on Modal Auth Errors | `src/components/auth/AccountModal.jsx` | Form error boxes rely on color contrast rather than ARIA live region announcement. | **P4** | **Documented (Open Enhancement)** |
