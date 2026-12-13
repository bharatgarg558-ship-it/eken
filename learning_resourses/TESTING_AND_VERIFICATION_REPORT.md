# EKEN V3 — Testing & Verification Report

**Verification Date:** December 11, 2026  
**Workspace:** `d:\eken-v3`  
**Verification Methodologies Used:**
- **Automated Suite (`npm run test` -> `node scripts/verify-all.cjs`):** 64 static source, schema, relational ownership, and asset-existence assertions.
- **Linter (`npm run lint` -> `eslint .`):** Full codebase ESLint validation.
- **Production Build (`npm run build` -> `vite build`):** Vite 5.4.21 rollup bundling verification.
- **Runtime Browser Automation (Playwright against `http://localhost:5173`):** Live interactive E2E execution across Journeys A–E, failure/tampering tests, 404 route checks, review slider interaction, and viewport overflow checks (`1440x900` & `375x812`).

---

## 1. Build, Lint, and Automated Suite Results

*Note: All checks below will be re-executed after the final documentation edits.*

### 1.1 Automated Suite (`npm run test`) — **64 / 64 PASSED**
Executed `node scripts/verify-all.cjs` across 11 verification sections:
1. Domain Data Models (40 products, minor-unit pricing, popularity `[0, 100]`, 5 ateliers with `tel:`/`mailto:`, 5 categories) — **9/9 PASS**
2. Local Assets Existence (all 86 unique `/assets/` paths referenced in `src/` exist physically under `public/assets/`) — **1/1 PASS**
3. Cart Calculations & Locked Decisions (`SHIPPING = 0`, `TAX_RATE = 0`, mandatory shipping/tax notice, excluded checkout button, total quantity counter) — **4/4 PASS**
4. Empty-Screen / History Exception Prevention (`ScrollRestoration` absent, `ScrollToTop` active) — **2/2 PASS**
5. Styles, Typography & Accessibility (Google fonts in `index.html`, tokens in `index.css`, `:focus-visible`) — **3/3 PASS**
6. Authentication, Customer Profile & Security (minor-unit orders + email filter, SHA-256 hashing + initials, full auth lifecycle, generic sign-in error, dual `AccountModal` views, `#E2FF32` accent CTA, zero OTP flows, navbar/provider wiring) — **9/9 PASS**
7. V2 UX Refinements & Pre-Review Interactions (`NotificationProvider` + `ToastContainer`, `AuthPromptModal`, `requireAuth` guards across cards/details/wishlist, 44x44px cart steppers, `ConfirmationModal` before cart removal & clear, consistent notifications) — **9/9 PASS**
8. Customer Review Section & Motion (`>= 9` reviews, mounted above footer in `Layout`, required heading/copy, `marquee-ltr` seamless loop, dynamic initials with zero human portrait avatars) — **5/5 PASS**
9. Product Catalog Alignment (`public/assets/real/gemini2` present with 77 files, spotlight mappings `prod-01`/`prod-10`/`prod-40`, zero legacy `/assets/real/gemini/` strings in `products.js` or `reviews.js`) — **7/7 PASS**
10. FE Corrections & Enhancements (Tasks 01–07: URL `sort` persistence, `userStorage` exports + isolation, centralized 5/10/15 quantity caps, cart studio cards + links, review slider mask removal + wrap control, `mailto:` display + copy feedback on PDP, `furnitureType` + `tags` on all 40 products + 40/40 unique primary images) — **9/9 PASS**
11. Audit Remediation & Hardening (`useLocalStorage.js` removed, `NotificationContext` timer cleanup via `timersRef`, strict catalog checks in Cart/Wishlist hydration, `AuthContext` dual session match + `pendingResetTokens`, 3 unique order IDs in `orders.js`, all 5 sellers' `featuredPiece` owned by matching `sellerId`) — **6/6 PASS**

### 1.2 ESLint (`npm run lint`) — **PASSED (0 errors, 0 warnings)**
`eslint .` exited cleanly with status `0`.

### 1.3 Vite Production Build (`npm run build`) — **PASSED**
Observed build output (`vite v5.4.21`):
- Modules transformed: `1,618`
- `dist/index.html`: `1.41 kB` (`gzip: 0.75 kB`)
- `dist/assets/index-*.css`: `39.79 kB` (`gzip: 7.64 kB`)
- `dist/assets/index-*.js`: `357.36 kB` (`gzip: 95.65 kB`)
- Build duration: `5.75s` (clean exit code `0`)

---

## 2. Runtime Browser Verification (Playwright against `npm run dev`)

Two complete Playwright verification runs were executed against the running Vite dev server (`http://localhost:5173`) after all Phase 9 source modifications:

### Console, Runtime & Network Telemetry
- **Uncaught `pageerror` count:** `0`
- **Browser `console.error` count:** `0` (`consoleErrors: []`)
- **Failed HTTP/asset requests (`>= 400`, excluding favicon):** `0` (`failedRequests: []`)

### User Journeys Verified at Runtime

| Journey | Scenario Tested | Exact Runtime Result |
|---|---|---|
| **Journey A — New User** | Open Sign Up tab -> register `audit.qa@example.com` -> browse `/products` -> open `/product/prod-01` -> add to cart & wishlist -> open modal -> click `Sign Out` -> inspect `#signin-password` -> visit `/cart` | **PASS:** `signedUpHeading: true`, `leftoverPasswordAfterLogout: ""`, `cartEmptyAfterLogout: true` |
| **Journey B — Returning User, Tampering Defense & Isolation** | Sign in as `aditya@example.com` -> add `prod-01` (`₹62,000`) to cart & wishlist -> inject fake items (`prod-999-fake` `'Ghost Chair'`, `prod-888-fake` `'Ghost Lamp'`) + overwrite `prod-01` stored price to `100` in `localStorage` -> reload `/cart` & `/wishlist` -> sign out & sign in as `patron@example.com` -> verify empty bag -> switch back to `aditya@example.com` | **PASS:** `ghostRejectedCart: true`, `ghostRejectedWishlist: true`, `forgedPriceRestoredTo62000: true`, `userIsolationEnforced: true`, `adityaRestoredCart: true` |
| **Journey C — Discovery, Sorting, Search & Back Navigation** | `ProductsPage`: `/products?category=dining&tag=Teak%20Wood` -> select `#desktop-sort-select` `price-asc` -> click product -> `page.goBack()` -> check URL & dropdown; open Navbar search -> type `"teak dining"` -> press `Escape`. `CategoryPage`: `/category/dining` -> select `price-desc` -> open product -> `page.goBack()` | **PASS:** `urlPreserved: true`, `sortValueAfterBack: "price-asc"`, `searchDropdownVisible: true`, `searchClosedAfterEscape: true`, `categoryUrlPreserved: true`, `categorySortPreserved: true` |
| **Journey D — Atelier Attribution & Inquiry** | Inspect `mailto:` link on `/product/prod-01`, open `/seller/atelier-taru` and verify featured product link, open `/cart` and verify atelier link & contact block | **PASS:** `mailtoHref: "mailto:curator@taruatelier.in?subject=Inquiry regarding Eken%20Narmada%20Sideboard (prod-01)"`, `featuredHref: "/product/prod-01"`, `cartHasSellerLink: true` |
| **Journey E — Quantity Restrictions & Destructive Confirmation Modals** | On `/cart`, step `prod-01` (Large Furniture, max 5) up via `+` until `aria-disabled="true"` & cap notice appears; inspect cap copy on `/product/prod-05` (max 10) & `/product/prod-17` (max 15); click minus at qty 1 -> verify `Remove this product?` modal -> confirm `Yes, Remove`; on `/wishlist` open Clear Wishlist `alertdialog` -> Cancel & verify items remain | **PASS:** `plusAriaDisabled: "true"`, `capBannerVisible: true`, `prod05MaxText: true`, `prod17MaxText: true`, `cartRemoveModalTriggered: true`, `cartEmptyAfterRemove: true`, `wishClearModalVisible: true`, `wishStillHasItem: true` |

### Failure & Resilience Tests Verified at Runtime

| Failure Test | Scenario | Exact Runtime Result |
|---|---|---|
| **Guest Cart/Wishlist Gating** | Click Add to Bag while logged out | **PASS:** `AuthPromptModal` intercepted action (`unauthenticatedAddBlocked: true`) |
| **Invalid Login Credentials** | Sign in with `aditya@example.com` + wrong password | **PASS:** Generic message shown (`invalidLoginGenericError: true`), `#signin-password` immediately cleared (`passwordClearedOnFailedSignIn: true`) |
| **Reset Password & Account Removal** | Forgot password -> Reset Link Simulator -> Update password -> Sign in with new password -> Remove Account Permanently (`Yes, Remove Account`) | **PASS:** `signedInAfterReset: true`, account purged from `eken_accounts_registry` (`accountRemovedFromStorage: true`) |
| **404 / Unknown Entity Routes** | Navigate to `/product/prod-999`, `/category/nonexistent-cat`, `/seller/nonexistent-seller` | **PASS:** Graceful `NotFoundPage` rendered cleanly on all three (`invalidProductHandled: true`, `invalidCategoryHandled: true`, `invalidSellerHandled: true`) |
| **Review Slider Navigation & Edge Coverage** | Scroll down to `CustomerReviewSection`, click `Scroll reviews backward` & `Scroll reviews forward` | **PASS:** Track stayed pinned across both viewport edges (`coversLeftEdge: true`, `coversRightEdge: true`), no blank gap |
| **Responsive Layout Overflow** | Measure `document.documentElement.scrollWidth - window.innerWidth` on desktop (`1440x900`) and mobile (`375x812`) across Home, Atelier Detail, and Cart | **PASS:** All measured values `-17` (`<= 0`, zero horizontal scrollbars or clipping) |

---

## 3. Unverified / Non-Testable Without Backend Infrastructure

The following behaviors cannot be truly verified end-to-end because the application has **no backend server**:
1. **External Email Client Launch (`mailto:`) / Phone Dialer (`tel:`):** Verified exact constructed `href` attributes (`mailto:curator@taruatelier.in?...`) in DOM; OS native mail/phone handler invocation is outside headless Chromium automation.
2. **Real Transactional Email Delivery & Multi-Device Persistence:** Password reset link dispatch and newsletter subscription have no SMTP/API endpoint and run only via client-side state/simulator.
3. **Server-Side Authorization & Payment Processing:** There are no backend endpoints or checkout flows (`D-03`).
4. **Reset Token Mismatch via UI Input:** `resetPassword` token enforcement (`pendingResetTokens`) was enforced in `AuthContext.jsx` and statically verified in Section 11 of `verify-all.cjs`; UI does not expose a manual reset-token text box because reset links are simulated in-memory via the Forgot view's simulator button.
