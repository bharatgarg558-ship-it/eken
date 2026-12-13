# EKEN V3 — Viva & Technical Interview Question Bank (54 Questions)

Every question and answer reflects the actual implementation in `d:\eken-v3`.

---

## Level 1 — Basic (18 Questions)

**Q1. What is the purpose of the EKEN V3 project?**
- **Beginner Answer:** It is an online storefront showcase for handcrafted Indian solid-wood furniture made by partner studios (ateliers), letting users browse, filter, contact studios directly, and manage user-specific carts and wishlists.
- **Technical Explanation:** A React 18 SPA implementing client-side discovery, URL-persisted filters/sorting, browser Web Crypto authentication, and user-isolated persistence (`localStorage`/`sessionStorage`) without a backend server.
- **File:** [HomePage.jsx](file:///d:/eken-v3/src/pages/HomePage.jsx), [PROJECT_OVERVIEW.md](file:///d:/eken-v3/PROJECT_OVERVIEW.md)
- **Example:** Browsing 40 pieces across 5 architectural spaces like `Dining & Kitchen` and inquiring directly with `Atelier Taru`.

**Q2. Why did the project use React instead of plain HTML and Vanilla JavaScript?**
- **Beginner Answer:** React lets us build reusable pieces like `ProductCard` once and automatically keeps UI badges, totals, and modals in sync whenever data changes.
- **Technical Explanation:** React's declarative JSX component model, Virtual DOM diffing, and Context API avoid manual DOM queries (`document.getElementById`) and state desynchronization across 9 routes.
- **File:** [src/App.jsx](file:///d:/eken-v3/src/App.jsx), [ProductCard.jsx](file:///d:/eken-v3/src/components/ui/ProductCard.jsx)
- **Example:** Rendering all 40 products using one `<ProductCard />` component repeated by `.map()`.

**Q3. What is a React component?**
- **Beginner Answer:** A reusable JavaScript function that accepts inputs (`props`) and returns JSX describing how part of the screen looks and behaves.
- **Technical Explanation:** Functional components encapsulate local hooks (`useState`, `useEffect`) and declarative markup.
- **File:** [SellerCard.jsx](file:///d:/eken-v3/src/components/ui/SellerCard.jsx)
- **Example:** `<SellerCard seller={seller} />` turns one seller object into a workshop card on `/sellers`.

**Q4. Is EKEN V3 a full-stack app with an API and database?**
- **Beginner Answer:** No. It is a **frontend-only** application. Catalog data lives in JS files, and user accounts/carts/wishlists are saved in the browser's storage.
- **Technical Explanation:** There is no Express/Node HTTP backend or SQL/NoSQL database; `src/data/*.js` stores read-only catalog collections and `userStorage.js` wraps Web Storage APIs.
- **File:** [src/data/products.js](file:///d:/eken-v3/src/data/products.js), [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js)
- **Example:** Orders on initial sign-in come from seeded [orders.js](file:///d:/eken-v3/src/data/orders.js), not a `/api/orders` call.

**Q5. What is Vite and how does it differ from React?**
- **Beginner Answer:** React renders the UI in the browser; Vite is the developer tool/bundler that compiles `.jsx` files and runs the local development server (`localhost:5173`).
- **Technical Explanation:** Vite serves native ES modules in development via HMR and runs Rollup during `npm run build` to bundle `1,618` modules into optimized static assets inside `dist/`.
- **File:** [package.json](file:///d:/eken-v3/package.json), [vite.config.js](file:///d:/eken-v3/vite.config.js)

**Q6. What is `index.html`'s role in a Single-Page Application?**
- **Beginner Answer:** It is the single HTML shell file holding `<div id="root"></div>`, Google Fonts, and the `<script>` tag that launches React.
- **Technical Explanation:** All 9 pages render dynamically by swapping React trees inside `#root` rather than loading new `.html` pages from a server.
- **File:** [index.html](file:///d:/eken-v3/index.html), [src/main.jsx](file:///d:/eken-v3/src/main.jsx)

**Q7. How is styling handled across the application?**
- **Beginner Answer:** Using Tailwind CSS utility classes paired with global CSS variables and Google Fonts (`Playfair Display` headings + `Plus Jakarta Sans` body).
- **Technical Explanation:** [index.css](file:///d:/eken-v3/src/index.css) defines `:root` color tokens (`#FAF8F5`, `#1E140E`, `#D1405D`) and [tailwind.config.js](file:///d:/eken-v3/tailwind.config.js) maps them into Tailwind classes like `aspect-[4/5]`.

**Q8. Why is the checkout button missing on the Cart page?**
- **Beginner Answer:** Because this showcase version intentionally avoids fake payment screens and connects patrons directly with ateliers for orders.
- **Technical Explanation:** Architectural constraint (`D-02`, `D-03`) keeps shipping (`0`), tax (`0`), omits Checkout, displays `"Shipping and tax are not included in this version."`, and provides a `"Continue Shopping"` link.
- **File:** [CartPage.jsx](file:///d:/eken-v3/src/pages/CartPage.jsx), [formatPrice.js](file:///d:/eken-v3/src/utils/formatPrice.js)

**Q9. How does navigation between pages happen without refreshing the browser?**
- **Beginner Answer:** React Router replaces the browser URL cleanly in memory using `<Link>` and `<NavLink>` instead of `<a href="/cart">` tags.
- **Technical Explanation:** `<BrowserRouter>` intercepts anchor routing via the HTML5 History API (`pushState`), preserving active React Context states cleanly.
- **File:** [src/App.jsx](file:///d:/eken-v3/src/App.jsx), [Navbar.jsx](file:///d:/eken-v3/src/components/layout/Navbar.jsx)

**Q10. How many products, studios, categories, and reviews exist in the project?**
- **Beginner Answer:** 40 furniture products, 5 creative studios (ateliers), 5 architectural room categories, and 9 customer reviews.
- **File:** [products.js](file:///d:/eken-v3/src/data/products.js), [sellers.js](file:///d:/eken-v3/src/data/sellers.js), [categories.js](file:///d:/eken-v3/src/data/categories.js), [reviews.js](file:///d:/eken-v3/src/data/reviews.js)

**Q11. How are icons displayed across buttons and cards?**
- **Beginner Answer:** Via lightweight React icon components imported from `lucide-react` (like `<Heart />`, `<ShoppingBag />`, `<Mail />`).
- **Technical Explanation:** Named ES imports let Rollup tree-shake unused icons out of the compiled bundle.
- **File:** [ProductCard.jsx](file:///d:/eken-v3/src/components/ui/ProductCard.jsx)

**Q12. What happens when a user visits a broken URL like `/product/prod-999` or `/random-page`?**
- **Beginner Answer:** Instead of crashing with a white screen, EKEN displays a friendly `"Not Found"` screen with buttons to go back Home or browse the catalog.
- **Technical Explanation:** Specific entity pages check `if (!product) ...`, `if (!category) ...`, `if (!seller) ...`, while `<Route path="*" element={<NotFoundPage />} />` catches all unrecognized paths.
- **File:** [NotFoundPage.jsx](file:///d:/eken-v3/src/pages/NotFoundPage.jsx), [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx)

**Q13. What does `<ScrollToTop />` do?**
- **Beginner Answer:** Every time you open a different page route, it scrolls you back to the top of the screen cleanly.
- **Technical Explanation:** Uses `useLocation().pathname` inside `useEffect` to invoke `window.scrollTo(0, 0)` safely—avoiding React Router's `<ScrollRestoration />` which crashes inside `<BrowserRouter>`.
- **File:** [ScrollToTop.jsx](file:///d:/eken-v3/src/components/layout/ScrollToTop.jsx)

**Q14. What does `ImageWithFallback` do?**
- **Beginner Answer:** Shows a smooth loading placeholder while a photo downloads, and displays a neat fallback box if an image fails to load.
- **Technical Explanation:** Tracks `[loaded, setLoaded]` and `[error, setError]` states per `src`, preventing layout collapse on slow networks or bad URLs.
- **File:** [ImageWithFallback.jsx](file:///d:/eken-v3/src/components/ui/ImageWithFallback.jsx)

**Q15. How are user avatars displayed in the Navbar and reviews without uploading user photos?**
- **Beginner Answer:** By generating 2-letter initials cleanly from the user's full name (e.g., `"Aditya Sharma"` becomes `"AS"`).
- **Technical Explanation:** `getInitials(name)` splits trimmed words and uppercases the first letter of the first and last word, avoiding fake stock portraits.
- **File:** [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js)

**Q16. How does the `mailto:` email button on a product page know which studio to email?**
- **Beginner Answer:** Every product stores a `sellerId` pointing to its maker, so EKEN looks up that studio's email and inserts it right into the link.
- **Technical Explanation:** `sellers.find((s) => s.id === product.sellerId)` retrieves `seller.email`, rendering `<a href="mailto:${seller.email}?subject=...">` and showing a click-to-copy toast via `handleEmailRevealAndCopy`.
- **File:** [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx)

**Q17. What does the Cart badge number in the header represent?**
- **Beginner Answer:** It counts the total **quantity of units** across your cart, not just the number of distinct furniture types (`2` chairs + `1` desk = `3`).
- **Technical Explanation:** `totalItems = items.reduce((sum, item) => sum + item.quantity, 0)` per locked constraint `D-04`.
- **File:** [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [Navbar.jsx](file:///d:/eken-v3/src/components/layout/Navbar.jsx)

**Q18. What scripts are configured in `package.json`?**
- **Beginner Answer:** `dev` (starts live server), `build` (builds production files), `lint` (checks code quality), `test` (runs automated checks), and `preview` (previews `dist/`).
- **File:** [package.json](file:///d:/eken-v3/package.json)

---

## Level 2 — Intermediate (18 Questions)

**Q19. How does customer authentication work from form submit to storage?**
- **Beginner Answer:** Passwords are converted into one-way cryptographic SHA-256 hashes before comparing against saved account records, then active session metadata is stored so you stay signed in across refreshes.
- **Technical Explanation:** `signIn` checks email/password validity, hashes input via `crypto.subtle.digest('SHA-256', ...)`, matches against `eken_accounts_registry`, sets `user`, writes `{ userId, email, signedInAt }` into `localStorage` (`rememberMe`) or `sessionStorage`, and clears `signInPassword`.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js)

**Q20. Why are cart and wishlist items linked to `user.id` instead of username or password?**
- **Beginner Answer:** Passwords should never be exposed in storage keys, and display names can change or match someone else's name, whereas `user.id` is unique and permanent.
- **Technical Explanation:** `userStorage.js` exposes `getId(user)` and builds deterministic keys `eken_kv_v1::<host>::<user.id>::cart|wishlist`, guaranteeing strict separation on shared machines.
- **File:** [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js)

**Q21. Why does EKEN store prices as integers like `6200000` instead of `62000` or `62000.50`?**
- **Beginner Answer:** Computers make tiny rounding mistakes with decimal floating-point math (`0.1 + 0.2 = 0.30000000000000004`), so storing paise as whole integers guarantees 100% accurate sums.
- **Technical Explanation:** All arithmetic runs in integer minor units (`paise`), converted only at render time via `formatPrice()` (`Math.round(minorUnits / 100)` + `Intl.NumberFormat('en-IN')`).
- **File:** [formatPrice.js](file:///d:/eken-v3/src/utils/formatPrice.js)

**Q22. How does URL-persisted filtering and sorting work when navigating back from a Product page?**
- **Beginner Answer:** Instead of keeping selected filters inside temporary component memory that resets when you leave the page, EKEN stores them in the URL address bar (`?category=dining&sort=price-asc`).
- **Technical Explanation:** `ProductsPage` and `CategoryPage` synchronize filters/sort directly with React Router's `useSearchParams()`. Pressing Browser Back returns to the exact query URL and immediately restores `sortBy` and filtered results.
- **File:** [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx), [CategoryPage.jsx](file:///d:/eken-v3/src/pages/CategoryPage.jsx)

**Q23. What happens internally if a signed-out visitor clicks "Add to Cart" or a Wishlist Heart?**
- **Beginner Answer:** An intercept popup (`AuthPromptModal`) asks them to Log In or Create Account instead of saving orphaned items.
- **Technical Explanation:** `requireAuth(callback)` checks `if (user)`. When `null`, it skips the mutation callback and sets `isAuthPromptOpen = true`.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [AuthPromptModal.jsx](file:///d:/eken-v3/src/components/auth/AuthPromptModal.jsx)

**Q24. How are category purchase quantity limits (5, 10, 15) centralized cleanly?**
- **Beginner Answer:** Rather than scattering `if (product.id === ...)` rules in 4 separate files, one config utility (`quantityLimits.js`) computes the rule for any product.
- **Technical Explanation:** `getQuantityRule(product)` inspects `product.furnitureType` (`DINING_CHAIR_OR_STOOL_TYPES` -> `15`, `LOUNGE_OR_ACCENT_CHAIR_TYPES` -> `10`, large furniture -> `5`), and `validateCartQuantityAddition` / `validateCartQuantityUpdate` enforce caps across PDP, ProductCard, Wishlist Move, and Cart.
- **File:** [quantityLimits.js](file:///d:/eken-v3/src/utils/quantityLimits.js)
- **Example:** Dining chair `prod-17` caps at `15`; armchair `prod-05` caps at `10`; sideboard `prod-01` caps at `5`.

**Q25. Explain the exact Provider nesting order in `App.jsx` and why it matters.**
- **Beginner Answer:** Providers must wrap the components that depend on them—just like `AuthProvider` must sit outside `CartProvider` because the cart needs to know *who* is logged in.
- **Technical Explanation:** `BrowserRouter` -> `NotificationProvider` -> `AuthProvider` -> `CartProvider` -> `WishlistProvider`. Changing this order (e.g., putting `CartProvider` above `AuthProvider`) would crash `useAuth()` inside `CartProvider`.
- **File:** [src/App.jsx](file:///d:/eken-v3/src/App.jsx)

**Q26. Why does EKEN wrap `useContext` inside custom hooks (`useAuth`, `useCart`, etc.)?**
- **Beginner Answer:** It saves repeating imports and gives developers a clear error message if they accidentally render a component outside its Provider.
- **Technical Explanation:** Each hook (`src/hooks/useCart.js`) checks `if (!context) throw new Error(...)`, catching provider wiring mistakes immediately instead of mysterious `Cannot read properties of null` crashes.
- **File:** [useCart.js](file:///d:/eken-v3/src/hooks/useCart.js)

**Q27. How does EKEN prevent accidental deletion of cart items, wishlist items, or user accounts?**
- **Beginner Answer:** Clicking Trash, stepping quantity below `1`, clearing the wishlist, or deleting an account opens a warning confirmation popup first.
- **Technical Explanation:** Components set pending state (`pendingRemovalItem` or `clearConfirmOpen`) and render `<ConfirmationModal role="alertdialog" />`, which focuses the safe `Cancel` button automatically on mount.
- **File:** [ConfirmationModal.jsx](file:///d:/eken-v3/src/components/common/ConfirmationModal.jsx), [CartPage.jsx](file:///d:/eken-v3/src/pages/CartPage.jsx), [WishlistPage.jsx](file:///d:/eken-v3/src/pages/WishlistPage.jsx)

**Q28. What prevents sign-in errors from helping attackers guess valid patron emails ("account enumeration")?**
- **Beginner Answer:** Whether the email doesn't exist or the password is wrong, the error message says the exact same thing: `"Invalid email or password. Please try again."`
- **Technical Explanation:** Both unknown email and wrong `passwordHash` throw identical errors; `requestPasswordReset` similarly returns a generic response regardless of whether an email exists.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx)

**Q29. How do React `useMemo` and `useCallback` improve runtime behavior in EKEN V3?**
- **Beginner Answer:** They remember calculation results and function definitions across renders unless their inputs actually change.
- **Technical Explanation:** `ProductsPage` avoids re-scanning 40 items' tag arrays and multi-field strings when opening the mobile filter drawer, while `CartContext`/`NotificationContext` keep callback identities stable for `useEffect` dependencies.
- **File:** [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx), [NotificationContext.jsx](file:///d:/eken-v3/src/context/NotificationContext.jsx)

**Q30. How are toast notifications kept from piling up endlessly or leaking timers?**
- **Beginner Answer:** Only the 3 newest toasts stay visible, and dismissing one cancels its auto-close timer cleanly.
- **Technical Explanation:** `NotificationContext` slices to `.slice(-3)` and stores every `setTimeout` ID in `timersRef = useRef(new Map())`, clearing canceled, evicted, or unmounted timers.
- **File:** [NotificationContext.jsx](file:///d:/eken-v3/src/context/NotificationContext.jsx)

**Q31. Why do modals (`AccountModal`, `ConfirmationModal`) and `ToastContainer` use `createPortal`?**
- **Beginner Answer:** It attaches dialogs directly to `<body>` so sticky headers or overflow-hidden sections never clip them halfway off-screen.
- **Technical Explanation:** `createPortal(jsx, document.body)` breaks out of CSS stacking contexts while preserving React Context inheritance.
- **File:** [AccountModal.jsx](file:///d:/eken-v3/src/components/auth/AccountModal.jsx), [ToastContainer.jsx](file:///d:/eken-v3/src/components/common/ToastContainer.jsx)

**Q32. How is `ProductsPage` keyword search able to match studio names and materials, not just titles?**
- **Beginner Answer:** For each product, the search check looks at 8 fields—including its studio's name/location, timber materials, tags, ID, and description.
- **Technical Explanation:** `filteredProducts` joins `sellers.find((s) => s.id === product.sellerId)` on the fly and checks lowercase substring matches across `title`, `description`, `id`, `furnitureType`, `roomType`, `materials`, `tags`, and `seller.name`/`location`.
- **File:** [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx)

**Q33. Why do product cards and product details associate studio contact options dynamically in Cart as well?**
- **Beginner Answer:** Each cart item stores `sellerId`, so `CartPage` joins `sellers.js` to render that piece's exact studio name, city, phone, and email right inside the cart row.
- **Technical Explanation:** Eliminates stale hardcoded studio blocks—even if a user adds pieces from 3 different studios (`atelier-taru`, `deccan-joinery`, `sahyadri-design`), `CartPage` displays accurate attribution per item plus a combined `Atelier Concierge` sidebar.
- **File:** [CartPage.jsx](file:///d:/eken-v3/src/pages/CartPage.jsx)

**Q34. What is the difference between signing out (`signOut`) and deleting an account (`deleteAccount`) regarding browser storage?**
- **Beginner Answer:** Signing out only logs you off so your saved cart/wishlist wait safely for next login; deleting an account permanently wipes both your registry entry and your saved storage keys.
- **Technical Explanation:** `signOut()` calls `clearBrowserSession()` only; `deleteAccount()` additionally calls `clearUserStorage(deletingUserId)` and removes the user record from `eken_accounts_registry`.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js)

**Q35. How does `sortProducts` guarantee sorting never mutates the master catalog order?**
- **Beginner Answer:** Before calling `.sort()`, it spreads items into a brand-new array (`[...items]`).
- **Technical Explanation:** JS `Array.prototype.sort` mutates in place; cloning first preserves `'featured'` baseline order and React immutability rules.
- **File:** [sortProducts.js](file:///d:/eken-v3/src/utils/sortProducts.js)

**Q36. Why did we remove `src/hooks/useLocalStorage.js` during the audit?**
- **Beginner Answer:** Nothing in the project imported or used it anymore because EKEN standardized user storage on `userStorage.js`.
- **Technical Explanation:** Static codebase analysis confirmed zero references; removing dead abstractions reduces confusion and maintenance surface.

---

## Level 3 — Advanced (18 Questions)

**Q37. How does EKEN prevent cross-user data leakage when User A logs out and User B logs in immediately on the same browser?**
- **Beginner Answer:** Every user's cart and wishlist live under separate `localStorage` keys containing their unique ID, and React clears in-memory items whenever `user` turns `null` or changes ID.
- **Technical Explanation:** `CartContext` and `WishlistContext` store `{ userId, items }` pairs in state and gate derived `items` behind `if (!activeUserId || cartState.userId !== activeUserId) return []`—guaranteeing **zero single-frame render flash** of User A's items during user switches, while `clearLegacySharedStorage()` deletes any legacy global keys.
- **File:** [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [WishlistContext.jsx](file:///d:/eken-v3/src/context/WishlistContext.jsx), [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js)

**Q38. What happens if someone opens browser DevTools, edits `localStorage` to set a product price to `₹1` (`100`), or injects a fake `prod-999-fake` item?**
- **Beginner Answer:** EKEN rejects fake items automatically and replaces tampered details with real prices from the master catalog on load.
- **Technical Explanation:** `sanitizeStoredCart` and `sanitizeStoredWishlist` require `products.find((p) => p.id === entry.product.id)`. Nonexistent IDs and duplicate IDs are dropped, quantities are clamped to `[1, maxQty]`, `product` snapshots are replaced cleanly by `catalogProduct`, and `setValue` immediately persists the sanitized list back to storage.
- **File:** [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [WishlistContext.jsx](file:///d:/eken-v3/src/context/WishlistContext.jsx)
- **Example:** Verified in Playwright where forged `100` minor units restored back to `₹62,000` (`prod-01`) and `prod-999-fake` vanished on page reload.

**Q39. Why was `#signin-password` previously leaking after Sign Out, and how was it fixed?**
- **Beginner Answer:** React kept the previous user's typed password sitting inside component state even after they clicked Sign Out and switched back to the login form.
- **Technical Explanation:** `AccountModal` stayed mounted via `Navbar` while switching views between `isAuthenticated` true/false; unless explicitly cleared inside `handleSignInSubmit`, the `SIGN OUT` handler, and the modal close effect, `signInPassword` retained stale characters in the DOM `#signin-password` input.
- **File:** [AccountModal.jsx](file:///d:/eken-v3/src/components/auth/AccountModal.jsx)

**Q40. Why does session hydration validate BOTH `session.userId` AND `session.email` against `eken_accounts_registry`?**
- **Beginner Answer:** Relying on ID alone could reconnect a stale or manually edited session object to a mismatched email address.
- **Technical Explanation:** `AuthProvider`'s startup `useEffect` requires `u.id === session.userId && u.email.toLowerCase() === session.email.toLowerCase()`, calling `clearBrowserSession()` if validation fails.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx)

**Q41. How does the Customer Review Slider avoid blank gaps when clicking Previous/Next during an active CSS keyframe animation?**
- **Beginner Answer:** It measures how far CSS animation has already shifted the track at the exact moment you click, then clamps scrolling within safe bounds.
- **Technical Explanation:** `handleScroll` reads `window.getComputedStyle(track).transform` via `new DOMMatrixReadOnly(styleTransform)` (`matrix.m41`), calculates `maxSafeScroll = Math.max(0, track.scrollWidth + currentTx - scroller.clientWidth)`, and wraps around `halfWidth` seamlessly.
- **File:** [CustomerReviewSection.jsx](file:///d:/eken-v3/src/components/home/CustomerReviewSection.jsx)

**Q42. Why is `validateCartQuantityAddition` enforced inside `CartContext` as well as inside UI steppers?**
- **Beginner Answer:** If a button disabled state is bypassed (or items come from Wishlist or Quick Add), the central cart logic still refuses to exceed `maxQty`.
- **Technical Explanation:** Enforcing invariants inside the data layer (`addItem`, `updateQuantity`, and `sanitizeStoredCart`) prevents race conditions, repeated Quick Add clicks, and Wishlist-to-Cart moves from breaking business rules (`5`/`10`/`15`).
- **File:** [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [quantityLimits.js](file:///d:/eken-v3/src/utils/quantityLimits.js)

**Q43. Why are Wishlist-to-Cart moves ordered cleanly (`addItem` checked BEFORE `removeFromWishlist`)?**
- **Beginner Answer:** If your cart already has the maximum 5 sideboards, moving one from Wishlist warns you and **keeps** the piece in your Wishlist instead of deleting it!
- **Technical Explanation:** `handleMoveToCart` inspects `const result = addItem(product, 1)` and returns early on `!result.success` before calling `removeFromWishlist(product.id)`.
- **File:** [WishlistPage.jsx](file:///d:/eken-v3/src/pages/WishlistPage.jsx)

**Q44. What prevents `ProductCard` and `ProductDetailPage` from double-showing conflicting success and warning banners?**
- **Beginner Answer:** When adding an item hits the cap partway (e.g., wanting 3 more when only 2 fit), it shows one clear warning notice with a `"View Cart"` link rather than both green and amber boxes together.
- **Technical Explanation:** `ProductDetailPage.handleAddToCart` branches explicitly on `result.capped`, setting `setAddedNotice(false)` and `setLimitNotice(result.message)`.
- **File:** [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx)

**Q45. Why can't unsalted client-side SHA-256 + `localStorage` be shipped directly as secure production auth?**
- **Beginner Answer:** Anyone can open DevTools to view or alter `localStorage` and static seed hashes, and SHA-256 without random salts is too fast against password cracking.
- **Technical Explanation:** Security boundaries must execute server-side: salted slow KDFs (`Argon2id` or `bcrypt`), `HttpOnly; Secure; SameSite` cookies/JWTs, server-side authorization checks, and real expiring reset tokens sent via email API.
- **File:** [APPLICATION_AUDIT_REPORT.md](file:///d:/eken-v3/APPLICATION_AUDIT_REPORT.md)

**Q46. Why is `public/assets/real/eken-brand-spotlight.png` (`54.92 MB`) and unused imagery (`92.42 MB`) a performance concern in Vite?**
- **Beginner Answer:** Everything inside `public/` gets copied straight into the final `dist/` build without shrinking, making downloads very heavy on mobile connections.
- **Technical Explanation:** Audit static inspection found `140` unreferenced images (`92.42 MB`) and 19 referenced assets >`1.5 MB` (led by the `54.92 MB` spotlight PNG). Moving to responsive WebP/AVIF formats (`<= 300 KB`) and pruning dead directories would cut total site transfer size dramatically while JS stays at `95.65 kB` gzip.

**Q47. Why does EKEN bind `userStorage` keys with `getHost()` (`localhost:5173`, domain, etc.)?**
- **Beginner Answer:** Although browsers isolate origins natively, explicit host namespacing clarifies which environment/preview stored a record cleanly during multi-environment debugging.
- **Technical Explanation:** `buildUserKey` constructs `eken_kv_v1::${getHost()}::${userId}::${key}`, falling back safely to `'localhost'` during Node/SSR inspection.
- **File:** [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js)

**Q48. How does `ProductDetailPage` prevent stale image indices or old limit warnings when navigating between two products?**
- **Beginner Answer:** A `useEffect` watches `id` from the URL and resets thumbnail index to `0`, quantity to `1`, and notices to empty whenever you switch products.
- **Technical Explanation:** React reuses the mounted `<ProductDetailPage />` instance across `/product/prod-01` -> `/product/prod-02` transitions; syncing reset inside `useEffect(..., [id])` avoids lingering state from the previous piece.
- **File:** [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx)

**Q49. How does `resetPassword` protect against calling resets without going through `"Forgot your password?"`?**
- **Beginner Answer:** Requesting a reset creates a unique single-use secret token in memory (`pendingResetTokens`), and updating the password requires matching that token.
- **Technical Explanation:** `requestPasswordReset` sets `pendingResetTokens[email] = token` (`crypto.randomUUID()`); `resetPassword(email, newPassword, token)` verifies exact equality and removes the token on completion.
- **File:** [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx)

**Q50. Why are all 5 `sellers.featuredPiece` titles required to belong to matching `sellerId` products?**
- **Beginner Answer:** A studio's profile page shouldn't promote a furniture piece actually built by a different competing workshop!
- **Technical Explanation:** Static audit found cross-atelier mismatches; all 5 `featuredPiece` records were realigned to products owned by each matching `sellerId`, linked directly to `/product/:id`, and verified permanently in `scripts/verify-all.cjs` Section 11.
- **File:** [sellers.js](file:///d:/eken-v3/src/data/sellers.js), [SellerDetailPage.jsx](file:///d:/eken-v3/src/pages/SellerDetailPage.jsx)

**Q51. How would you migrate EKEN V3 from its current browser-only storage to a full-stack architecture?**
- **Beginner Answer:** Move `products`, `sellers`, `users`, `carts`, and `wishlists` into a real database (like PostgreSQL), create REST API endpoints (Express/FastAPI), and swap `userStorage.js` calls with authenticated HTTP requests.
- **Technical Explanation:** Replace `src/data/*.js` reads with React Query / `fetch('/api/products')`, migrate `AuthContext` to HTTP-only cookie sessions with Argon2id hashing + real SMTP tokens, validate cart limits server-side on `POST /api/cart`, and integrate payment webhooks (`Stripe`/`Razorpay`) when enabling checkout.

**Q52. How did EKEN avoid broken mobile horizontal scrolling on small (`375px`) viewports?**
- **Beginner Answer:** Using responsive Tailwind prefixes (`sm:text-right`, `flex-col sm:flex-row`, `overflow-x-hidden` on body/carousel container) so elements stack vertically on phones instead of overflowing sideways.
- **Technical Explanation:** Verified live in Playwright across desktop (`1440x900`) and mobile (`375x812`) views showing `scrollWidth - innerWidth <= 0` across Home, Seller Detail, and Cart.
- **File:** [SellerDetailPage.jsx](file:///d:/eken-v3/src/pages/SellerDetailPage.jsx), [index.css](file:///d:/eken-v3/src/index.css)

**Q53. Why does `CustomerReviewSection` wrap CSS animation inside `@media (prefers-reduced-motion: reduce)`?**
- **Beginner Answer:** People sensitive to motion or dizziness configure their OS to reduce animations, and `index.css` honors that automatically.
- **Technical Explanation:** Accessibility media query collapses transitions/animations to `0.01ms` globally without breaking interactive Prev/Next buttons.
- **File:** [index.css](file:///d:/eken-v3/src/index.css)

**Q54. Why does `verify-all.cjs` remain useful alongside browser end-to-end tests?**
- **Beginner Answer:** `npm run test` runs all 64 domain, schema, path, and architectural checks in under 1 second without even needing a browser open!
- **Technical Explanation:** Fast structural regression guards catch missing `public/assets/` images (`86/86`), invalid minor-unit prices, duplicate order IDs, or removed accessibility patterns before expensive Playwright E2E runs.
- **File:** [verify-all.cjs](file:///d:/eken-v3/scripts/verify-all.cjs)
