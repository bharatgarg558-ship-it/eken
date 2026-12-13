# EKEN V3 — Changelog & Audit Remediation Log

Summary of defects identified during the comprehensive application audit, their underlying root causes, exact code remediations applied, redundant code removed, and verification results.

---

## 1. Security & Data Integrity Remediations

### 1.1 Clear Password State Across Sign-In, Logout & Modal Close (`AUD-01`, P0)
- **Root Cause:** `signInPassword` in `src/components/auth/AccountModal.jsx` was only cleared on modal mount reset/certain tabs, leaving previously typed plaintext passwords visible inside `#signin-password` after failed sign-in attempts or after clicking `SIGN OUT` back to the Sign In form.
- **Files Modified:** `src/components/auth/AccountModal.jsx`
- **Changes Made:**
  - Cleared `setSignInPassword('')` unconditionally inside `handleSignInSubmit` after awaiting `signIn(...)`.
  - Cleared `signInEmail`, `signInPassword`, and `showSignInPassword` inside the `SIGN OUT` click handler.
  - Cleared all sensitive credential/recovery state (`signInPassword`, `signUpPassword`, `signUpConfirmPassword`, `newPassword`, `confirmNewPassword`, `resetToken`, `resetSubmitted`, `resetSuccessMessage`) when `isOpen` becomes `false`.
- **Behavioral Impact & Verification:** Confirmed in Playwright that invalid logins immediately empty `#signin-password` (`passwordClearedOnFailedSignIn: true`) and signing out returns an empty password field (`leftoverPasswordAfterLogout: ""`).

### 1.2 Enforce Strict Authoritative Catalog Validation on Cart & Wishlist Hydration (`AUD-02`, P1)
- **Root Cause:** `sanitizeStoredCart` (`src/context/CartContext.jsx`) and `sanitizeStoredWishlist` (`src/context/WishlistContext.jsx`) contained a permissive `|| entry.product` fallback, allowing corrupted or manually edited `localStorage` entries with invalid `prod-*` IDs or forged `price` numbers to render in UI totals.
- **Files Modified:** `src/context/CartContext.jsx`, `src/context/WishlistContext.jsx`
- **Changes Made:**
  - Removed the fallback and required `const catalogProduct = products.find((p) => p.id === entry.product.id)`. Entries missing from `products` or duplicated are dropped and `cleaned = true` triggers immediate re-persistence via `setValue`.
  - Authoritative catalog objects replace stored `entry.product` snapshots, restoring real prices if tampered.
- **Behavioral Impact & Verification:** Verified via Playwright storage-tampering test (`ghostRejectedCart: true`, `ghostRejectedWishlist: true`, `forgedPriceRestoredTo62000: true`) and Section 11 automated assertions.

### 1.3 Enforce Reset Token Matching & Dual `userId`/`email` Session Check (`AUD-03`, P1)
- **Root Cause:** `AuthContext.jsx` hydrated sessions solely by `session.userId`, and `resetPassword(email, newPassword)` allowed resetting passwords directly from component state without verifying an issued token.
- **Files Modified:** `src/context/AuthContext.jsx`, `src/components/auth/AccountModal.jsx`
- **Changes Made:**
  - Session hydration now checks both `u.id === session.userId` and case-insensitive `u.email.toLowerCase() === session.email.toLowerCase()`.
  - Added `pendingResetTokens` state map inside `AuthProvider`: `requestPasswordReset` issues a `crypto.randomUUID()` token stored per normalized email and returned to `AccountModal`; `resetPassword(email, newPassword, token)` verifies `token` against `pendingResetTokens[normalizedEmail]` before updating `passwordHash` and deletes the token after single use.
- **Behavioral Impact & Verification:** Full Forgot -> Reset Link Simulator -> Update Password -> Sign In lifecycle tested end-to-end in Playwright (`signedInAfterReset: true`) plus Section 11 static assertions.

---

## 2. Relational & Domain Data Corrections

### 2.1 Align Atelier Flagship Ownership & Order Primary Keys (`AUD-04`, P1)
- **Root Cause:** Static relational audit showed all 5 `sellers.featuredPiece` titles in `src/data/sellers.js` referenced products whose `sellerId` belonged to different ateliers, and `src/data/orders.js` assigned duplicate ID `'EKEN-8924'` to two distinct patron emails (`aditya@example.com` and `patron@example.com`).
- **Files Modified:** `src/data/sellers.js`, `src/data/orders.js`, `src/pages/SellerDetailPage.jsx`
- **Changes Made:**
  - Updated `featuredPiece` across all 5 ateliers in `src/data/sellers.js` to match an actual product owned by each studio (`atelier-taru` -> `'Eken Narmada Sideboard'`, `veedhi-woodcraft` -> `'Eken Kaveri Daybed'`, `shilp-bengal` -> `'Eken Malabar Armchair (Magnesium Hybrid)'`, `deccan-joinery` -> `'Eken Betwa 8-Seater Grand Dining Set'`, `sahyadri-design` -> `'Eken Godavari Writing Desk'`).
  - Linked `seller.featuredPiece` directly to `/product/${featuredProductMatch.id}` inside `SellerDetailPage.jsx` and updated mobile header layout (`text-right` -> `sm:text-right`).
  - Changed Meera Kapoor's order ID in `src/data/orders.js` from duplicate `'EKEN-8924'` to `'EKEN-8931'` (`'Bandra West, Mumbai'`).
- **Behavioral Impact & Verification:** Verified all 5 sellers match product ownership and all 3 seed order IDs are unique in `verify-all.cjs` Section 11; verified `/seller/atelier-taru` featured link navigates to `/product/prod-01` in Playwright (`featuredHref: "/product/prod-01"`, zero mobile overflow `-17`).

---

## 3. UI/UX, Control & Resource Cleanup

### 3.1 Redundant Dead Hook Removal & Notification Timer Cleanup (`AUD-06`, P3)
- **Files Modified / Deleted:**
  - **Deleted:** `src/hooks/useLocalStorage.js` (0 external imports anywhere in codebase).
  - **Modified:** `src/context/NotificationContext.jsx`
- **Changes Made:** Added `timersRef = useRef(new Map())` in `NotificationContext` to store active timeout handles per notification ID, clear timers when dismissed early or evicted above the 3-toast cap, and clear all timers on provider unmount.

### 3.2 Search Placeholder, Review Slider Wrapping, Notice Clutter & Modal Confirmation (`AUD-05`, P2)
- **Files Modified:** `src/components/layout/Navbar.jsx`, `src/components/ui/SellerCard.jsx`, `src/pages/ProductDetailPage.jsx`, `src/pages/WishlistPage.jsx`, `src/components/home/CustomerReviewSection.jsx`
- **Changes Made:**
  - Updated Navbar search placeholder from non-matching `"sal tables"` to `"Search teak dining tables, chairs, credenzas, ateliers..."` and added `Escape` key handler to close the search panel cleanly.
  - Applied `encodeURIComponent(seller.name)` inside `SellerCard.jsx` `mailto:` subject strings.
  - Prevented simultaneous green added banner + amber limit warning when `addItem` caps quantity in `ProductDetailPage.jsx`, and added a direct `"View Cart"` link on limit notices when the cart already holds units of the piece.
  - Added `ConfirmationModal` guard before `"Clear Wishlist"` executes in `WishlistPage.jsx`.
  - Updated `CustomerReviewSection.jsx` `handleScroll` to read `window.getComputedStyle(track).transform` (`DOMMatrixReadOnly.m41`) and clamp `maxSafeScroll` so Prev/Next wrapping avoids blank carousel gaps.

---

## 4. Test Suite Expansion (`scripts/verify-all.cjs`)

- Added **Section 11: Audit Remediation & Hardening** (6 new assertions covering `useLocalStorage.js` removal, timer cleanup, catalog hydration rejection of invalid IDs, dual session check + reset tokens, unique order IDs, and seller flagship ownership), expanding total automated verification coverage from 58 to **64 assertions**.

---

## 5. Summary Verification Status After Final Edits

- `npm run test` (`node scripts/verify-all.cjs`): **64/64 PASS**
- `npm run lint` (`eslint .`): **PASS (0 errors, 0 warnings)**
- `npm run build` (`vite build`): **PASS (`dist/` built cleanly in `5.75s`)**
- Playwright runtime browser suite (`Journeys A–E`, auth/tampering/404 failure tests, review slider coverage, desktop `1440x900` + mobile `375x812`): **PASS (0 console errors, 0 uncaught page errors, 0 failed network responses)**
